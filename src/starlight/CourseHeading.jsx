import { ChevronDown, Settings } from 'lucide-react';
import { labels } from '../v8/learning';
import { useSky } from './Context';

export function CourseHeading({ title, children = null, tool = null }) {
  const { subject, change } = useSky();
  return (
    <div className="p-heading">
      <h1>{title}</h1>
      <label className="p-switch-course">
        <span>{labels[subject]}</span>
        <ChevronDown size={17} />
        <select aria-label="切换学习科目" value={subject} onChange={(e) => change(e.target.value)}>
          {Object.entries(labels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <div className="p-heading-extra">
        {children}
        {tool && (
          <button className="icon" aria-label="设置" onClick={tool}>
            <Settings size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
