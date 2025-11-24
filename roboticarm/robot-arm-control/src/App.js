import React, { useState } from 'react';
import './App.css';
import logo from './logo.png';

const RobotArmSVG = ({ angles, activeChannel }) => {
  const centerX = 100, centerY = 180;
  return (
    <svg width="300" height="300" viewBox="0 0 200 200">
      <circle cx={centerX} cy={centerY} r="10" fill="#555" />
      {[1,2,3].map(i => (
        <g key={i} transform={`rotate(${i===3?90-angles[i]:angles[i]-90},${centerX},${i===1?centerY:i===2?100:40})`}>
          <rect
            x="95"
            y={i===1?100: i===2?40:0}
            width="10"
            height={i===1?80: i===2?60:40}
            fill={['#888','#AAA','#CCC'][i-1]}
          />
          {activeChannel === i && <text x="110" y={i===1?140: i===2?80:20} fill="#fff">⇧</text>}
        </g>
      ))}
      <g transform={`rotate(${angles[6] - 90},100,0)`}>
        <line x1="100" y1="0" x2="100" y2="-20" stroke="#F00" strokeWidth="4" />
        {activeChannel === 6 && <text x="110" y="-10" fill="#fff">⇧</text>}
      </g>
    </svg>
  );
};

export default function App() {
  const [angles, setAngles] = useState(Array(7).fill(90));
  const [activeChannel, setActiveChannel] = useState(null);

  const sendCommand = (ch, ang) => {
    fetch(`http://192.168.1.166/setServo?ch=${ch}&sp=5&ang=${ang}`, { method: 'POST' });
  };

  const handleAdjust = (idx, delta) => {
    setAngles(prev => {
      const newAngles = [...prev];
      if (idx === 1) {
        let a1 = Math.min(180, Math.max(0, newAngles[1] + delta));
        newAngles[1] = a1;
        newAngles[2] = 180 - a1;
        sendCommand(1, a1);
        sendCommand(2, 180 - a1);
        setActiveChannel(1);
      } else {
        let a = Math.min(180, Math.max(0, newAngles[idx] + delta));
        newAngles[idx] = a;
        sendCommand(idx, a);
        setActiveChannel(idx);
      }
      return newAngles;
    });
  };

  const wrapperStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100vw',
    height: '100vh',
    background: 'linear-gradient(135deg, #000000 0%, #FFA500 100%)',
    color: '#fff',
    overflow: 'hidden'
  };
  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: '16px',
    boxSizing: 'border-box'
  };
  const panelStyle = {
    flex: 1,
    textAlign: 'center',
    margin: '0 24px'
  };
  const headerStyle = {
    fontSize: '2.2rem',
    marginBottom: '16px'
  };
  const btnStyle = {
    background: 'transparent',
    border: '2px solid #fff',
    borderRadius: '4px',
    padding: '8px 16px',
    margin: '0 12px',
    fontSize: '1.4rem',
    color: '#fff',
    cursor: 'pointer'
  };
  const angleTextStyle = {
    fontSize: '1.8rem',
    margin: '12px 0'
  };
  const footerStyle = {
    position: 'absolute',
    bottom: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%'
  };
  const footerTextStyle = {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginLeft: '12px'
  };

  return (
    <div style={wrapperStyle}>
      <div style={containerStyle}>
        <div style={panelStyle}>
          <div style={headerStyle}>Robotic Arm Control Panel</div>
          <RobotArmSVG angles={angles} activeChannel={activeChannel} />
        </div>

        <div style={panelStyle}>
          {angles.map((ang, idx) => (
            idx === 2 ? null : (
              <div key={idx}>
                <div style={angleTextStyle}>Channel {idx}: {ang}°</div>
                <button style={btnStyle} onClick={() => handleAdjust(idx, -5)}>&lt;</button>
                <button style={btnStyle} onClick={() => handleAdjust(idx, 5)}>&gt;</button>
              </div>
            )
          ))}
        </div>
      </div>

      <div style={footerStyle}>
        <img src={logo} alt="Logo" style={{ height: '60px' }} />
        <span style={footerTextStyle}>Robotic Arm Control Panel</span>
      </div>
    </div>
  );
}
