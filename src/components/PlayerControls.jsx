import { useEffect } from 'react';
import { Pause, Play, Square, StepForward } from 'lucide-react';
import { Button } from './ui';

// Start / Pause / Resume, Step and Stop for a page's player.
// Keyboard: Space plays or pauses, → steps, Esc stops.
export default function PlayerControls({ player, status, startLabel, onStart, onStep, disabled }) {
  const playPause = () => {
    if (status === 'running') player.pause();
    else if (status === 'paused') player.resume();
    else if (!disabled) onStart();
  };
  const step = () => {
    if (status === 'paused') player.step();
    else if (status === 'idle' && !disabled) onStep();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        player.stop();
        return;
      }
      // Leave Space and arrows alone in form controls (arrows move sliders and
      // radio buttons) and on buttons (Space already clicks them).
      if (e.target.closest?.('input, select, textarea, button, [contenteditable]')) return;
      if (e.key === ' ') {
        e.preventDefault();
        playPause();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="primary"
        icon={status === 'running' ? Pause : Play}
        onClick={playPause}
        disabled={disabled && status === 'idle'}
        className="w-32"
        title="Space"
      >
        {status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : startLabel}
      </Button>
      <Button icon={StepForward} onClick={step} disabled={status === 'running' || (disabled && status === 'idle')} title="→">
        Step
      </Button>
      <Button icon={Square} onClick={() => player.stop()} disabled={status === 'idle'} title="Esc">
        Stop
      </Button>
    </div>
  );
}
