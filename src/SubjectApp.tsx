import { AudioLayer } from './starlight/Audio';
import { Intro } from './starlight/Panel';
import { SkyProvider } from './starlight/Context';
import { Tracker, applySizes } from './v8/Toolkit';
import { useMemo, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import { GaoshuApp } from './gaoshu/App';
import { COURSE_DOWN, COURSE_UP } from './gaoshu/course';
import { loadSubject, pythonTodayCount, saveSubject, todayKey, type Subject } from './sharedSettings';
import { App as PythonApp } from './v7/V7App';

// 学什么切换：Python / 高数上 / 高数下整套内容互换，进度、错题本、收藏、
// 模拟考各存各的；主题、动态效果、每日目标、字号共用（见 sharedSettings）。
// 选择记在本地，下次打开停在上次那门课。
applySizes();
export function SubjectApp() {
  const [subject, setSubject] = useState<Subject>(loadSubject);
  const [day, setDay] = useState(todayKey());
  useEffect(() => {
    const refresh = () => setDay(todayKey());
    const interval = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const change = (next: Subject) => {
    if (next === subject) return;
    try {
      history.replaceState(null, '', '#home');
    } catch {
      /* 内嵌预览器可能不支持 history */
    }
    saveSubject(next);
    setSubject(next);
    window.scrollTo(0, 0);
  };
  // 每日目标三门共用计数：每门首页要加上另外两门今天刷过的题数。
  // 与高数页共用同一个 query 缓存，刷完切回来数字就是新的。
  const gaoshuState = useQuery({
    queryKey: ['gaoshu-state'],
    queryFn: () => api.getGaoshuState({}),
  });
  const gaoshu2State = useQuery({
    queryKey: ['gaoshu2-state'],
    queryFn: () => api.getGaoshu2State({}),
  });
  const todayOf = (attempts: { problemId: string; createdAt: string }[] | undefined) => {
    const today = todayKey();
    return new Set(
      (attempts ?? []).filter((a) => todayKey(new Date(a.createdAt)) === today).map((a) => a.problemId),
    ).size;
  };
  const gaoshuToday = useMemo(() => todayOf(gaoshuState.data?.attempts), [gaoshuState.data, day]);
  const gaoshu2Today = useMemo(() => todayOf(gaoshu2State.data?.attempts), [gaoshu2State.data, day]);

  return (
    <SkyProvider subject={subject} change={change}>
      <Tracker subject={subject} />
      <Intro />
      <AudioLayer />
      {subject !== 'python' ? (
        <GaoshuApp
          key={subject}
          course={subject === 'gaoshu' ? COURSE_UP : COURSE_DOWN}
          onSubjectChange={change}
          othersToday={pythonTodayCount() + (subject === 'gaoshu' ? gaoshu2Today : gaoshuToday)}
        />
      ) : (
        <PythonApp onSubjectChange={change} gaoshuToday={gaoshuToday + gaoshu2Today} />
      )}
    </SkyProvider>
  );
}
