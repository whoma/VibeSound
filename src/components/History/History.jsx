import './History.css';

export default function History({ records }) {
  if (records.length === 0) return null;

  return (
    <div className="history">
      <h3>播放记录</h3>
      <div className="history-list">
        {records.map((record, index) => (
          <div key={`${record.time}-${index}`} className="history-item">
            {record.time} - {record.name}
          </div>
        ))}
      </div>
    </div>
  );
}
