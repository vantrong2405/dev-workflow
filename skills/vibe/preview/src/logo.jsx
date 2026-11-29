// Brand logo: a geometric mark (logo-marks.mjs) + the app name as a wordmark. Replaces icon-in-a-square placeholders.
import { logoMarks } from '../logo-marks.mjs';

export const Logo = ({ app, logo, mark, size = 'md', word = true, className = '' }) => {
  const name = logo?.mark ?? 'cloud';
  return (
    <span className={`logo logo-${size} ${className}`} data-mark={name}>
      <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logoMarks[name] ?? logoMarks.cloud }} />
      {word && <b className="logo-word">{logo?.word ?? app}</b>}
    </span>
  );
};
