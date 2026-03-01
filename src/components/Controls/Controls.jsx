import { SENSITIVITY_LABELS } from '../../constants/music';
import './Controls.css';

export default function Controls({
  isListening,
  sensitivity,
  onToggle,
  onSensitivityChange,
}) {
  return (
    <div className="controls">
      <button
        className={`start-btn${isListening ? ' active' : ''}`}
        onClick={onToggle}
      >
        {isListening ? '停止感应' : '启动感应'}
      </button>

      <div className="sensitivity-control">
        <label>
          灵敏度: <span>{SENSITIVITY_LABELS[sensitivity]}</span>
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={sensitivity}
          onChange={(e) => onSensitivityChange(parseInt(e.target.value, 10))}
        />
      </div>
    </div>
  );
}
