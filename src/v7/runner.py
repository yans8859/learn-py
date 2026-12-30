"""Run one batch in a temporary browser worker. Each case gets a new namespace and cwd."""
import builtins
import io
import json
import os
import sys
import tempfile
from time import perf_counter
import traceback
import reprlib
from contextlib import redirect_stdout, redirect_stderr

LIMIT = 24000
class OutputLimit(Exception):
    pass
class RequiredFunction(Exception):
    pass

class Output(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > LIMIT:
            raise OutputLimit("输出超过 24,000 个字符，请检查循环或打印内容。")
        return super().write(s)

def function_test(env, req):
    if not req:
        return
    name, args, kwargs, expected = req
    fn = env.get(name)
    if not callable(fn):
        raise RequiredFunction(f"题目要求定义函数 {name}，请检查函数名和大小写。")
    value = fn(*args, **kwargs)
    if value != expected or isinstance(value, bool) != isinstance(expected, bool):
        raise RequiredFunction(f"再检查 {name} 的返回值。函数要用 return 交回结果。")

def trace_recorder(result, out):
    """Bound the number of snapshots and limit each rendered value."""
    frames = result['frames'] = []
    show = reprlib.Repr()
    show.maxstring = show.maxother = 76
    show.maxlevel = 2
    show.maxlist = show.maxtuple = show.maxdict = 4
    def trace(frame, event, arg):
        if frame.f_code.co_filename != 'main.py':
            return None
        if len(frames) >= 180:
            result['truncated'] = True
            sys.settrace(None)
            return None
        if event in ('line', 'return', 'exception') and frame.f_lineno:
            values = {}
            for k, v in frame.f_locals.items():
                if not isinstance(k, str) or k.startswith(('_','.')) or callable(v) or isinstance(v, type(sys)):
                    continue
                try:
                    values[k[:48]] = show.repr(v)[:96]
                except Exception:
                    values[k[:48]] = '…'
                if len(values) >= 10:
                    break
            frames.append(dict(line=frame.f_lineno, event=event,
                scope=frame.f_code.co_name[:40], values=values, output=out.getvalue()[-260:]))
        return trace
    return trace

def run_case(source, case):
    text = case['input'].replace('\r\n', '\n')
    if text and not text.endswith('\n') or not text and case.get('emptyLine'):
        text += '\n'
    out = Output()
    err = Output()
    env = {'__name__': '__main__', '__file__': 'main.py', '__builtins__': dict(vars(builtins))}
    original = sys.stdin, os.getcwd()
    result = {}
    started = perf_counter()
    try:
        with tempfile.TemporaryDirectory() as tmp, redirect_stdout(out), redirect_stderr(err):
            try:
                os.chdir(tmp)
                sys.stdin = io.StringIO(text)
                try:
                    program = compile(source, 'main.py', 'exec', dont_inherit=True)
                    if case.get('trace'):
                        sys.settrace(trace_recorder(result, out))
                    try:
                        exec(program, env)
                    finally:
                        if case.get('trace'):
                            sys.settrace(None)
                except SystemExit as exc:
                    if exc.code not in (None, 0):
                        raise
                with redirect_stdout(Output()):
                    function_test(env, case.get('check'))
                if case.get('file') and not os.path.isfile(case['file']):
                    raise RequiredFunction('题目要求写入 data.txt，请在当前目录创建该文件。')
            finally:
                sys.stdin = original[0]
                os.chdir(original[1])
    except BaseException as error:
        tb = [frame for frame in traceback.extract_tb(error.__traceback__) if frame.filename == 'main.py']
        line = getattr(error, 'lineno', None) or (tb[-1].lineno if tb else None)
        message = error.msg if isinstance(error, SyntaxError) else str(error)
        result.update(kind=type(error).__name__, line=line, message=message[:750])
    result['elapsedMs'] = round(1000 * (perf_counter() - started), 2)
    result.update(output=out.getvalue(), stderr=err.getvalue()[:1600])
    return result

def run_batch(job):
    spec = json.loads(job)
    return json.dumps([run_case(spec['code'], t) for t in spec['cases']], ensure_ascii=False)
