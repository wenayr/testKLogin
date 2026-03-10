import React, { useState } from 'react';
import './App.css';
import { useCounter } from './useCounter';

const App: React.FC = () => {
  const { counter, history, rpcReady, increment, decrement, reset, countWithCallback } = useCounter();
  const [customValue, setCustomValue] = useState('');
  const [counting, setCounting] = useState(false);

  const handleIncrement = async () => {
    await increment(1);
  };

  const handleDecrement = async () => {
    await decrement(1);
  };

  const handleReset = async () => {
    await reset();
  };

  const handleCustomIncrement = async () => {
    const value = parseInt(customValue);
    if (isNaN(value)) return;

    if (value > 0) {
      await increment(value);
    } else if (value < 0) {
      await decrement(Math.abs(value));
    }
    setCustomValue('');
  };

  const handleCountWithCallback = async () => {
    const target = parseInt(customValue);
    if (isNaN(target)) return;

    setCounting(true);

    // Use callback to receive intermediate values
    await countWithCallback(target, (current) => {
      console.log('Counting:', current);
    });

    setCounting(false);
    setCustomValue('');
  };

  if (!rpcReady) {
    return <div className="container"><p>Connecting to RPC...</p></div>;
  }

  return (
    <div className="container">
      <h1>Counter App with RPC</h1>

      <div className="counter-display">
        <h2>{counter}</h2>
      </div>

      <div className="button-group">
        <button onClick={handleDecrement} disabled={counting}>-1</button>
        <button onClick={handleReset} disabled={counting}>Reset</button>
        <button onClick={handleIncrement} disabled={counting}>+1</button>
      </div>

      <div className="custom-controls">
        <input
          type="number"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          placeholder="Enter value..."
          disabled={counting}
        />
        <button onClick={handleCustomIncrement} disabled={counting || !customValue}>
          Add/Subtract
        </button>
        <button onClick={handleCountWithCallback} disabled={counting || !customValue}>
          Count to Value (with callback)
        </button>
      </div>

      {counting && <p className="counting-status">Counting in progress...</p>}

      <div className="history-section">
        <h3>History ({history.length} actions)</h3>
        <div className="history-list">
          {history.slice().reverse().map((item, index) => (
            <div key={index} className="history-item">
              <span className="action">{item.action}</span>
              <span className="value">→ {item.value}</span>
              <span className="time">{new Date(item.timestamp).toLocaleTimeString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;
