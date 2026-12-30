import { ExamMark } from './Marks';
import { Timer } from 'lucide-react';

export function ExamHeader({ label }) {
  return (
    <div className="exam-intro">
      <div>
        <h1>{label} 模拟考</h1>
        <p>满分 100 分，暂离后继续计时。</p>
      </div>
      <ExamMark />
    </div>
  );
}

export function ExamPlan({ title, minutes, parts, children }) {
  const points = parts.reduce((sum, [, count, score]) => sum + count * score, 0);
  return (
    <section className="panel exam-plan">
      <div className="a-between">
        <h2>{title}</h2>
        <span>
          <Timer size={16} />
          {minutes} 分钟
        </span>
      </div>
      <div className="exam-weights" aria-hidden="true">
        {parts.map(([kind, count, score]) => (
          <i key={kind} style={{ width: (100 * count * score) / points + '%' }} />
        ))}
      </div>
      <ul className="exam-parts" aria-label="题型分值">
        {parts.map(([kind, count, score]) => (
          <li key={kind}>
            <span>{kind}</span>
            <small>
              {count} 题 × {score} 分
            </small>
            <b>{count * score} 分</b>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
