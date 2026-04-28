import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = "http://localhost:8000/api";

const SAMPLE_VOLUNTEERS = [
  { name: "Dr. Ananya Sharma", skills: "Medical, Healthcare, Emergency Medicine", location: "Sector 5" },
  { name: "Rajesh Kumar", skills: "Civil Engineering, Construction, Structural Assessment", location: "Downtown" },
  { name: "Sarah Smith", skills: "Social Work, Counseling, Trauma Support", location: "East Wing" },
  { name: "Priya Nair", skills: "Water Sanitation, Public Health, Hygiene", location: "Falkawn" },
  { name: "Arjun Mehta", skills: "Education, Teaching, Child Development", location: "Tuikual North" },
];

const SAMPLE_TEXT = `Ward 5 has 34 cases of acute diarrhea. The local clinic has run out of ORS.
The primary school roof in Tuikual North partially collapsed. 120 children cannot attend class.
The water pump in Falkawn broke down 10 days ago. Around 200 families are collecting water from an open stream.`;

const urgencyColor = (score) => {
  if (!score) return '#6b7280';
  if (score >= 8) return '#f87171';
  if (score >= 5) return '#fb923c';
  return '#4ade80';
};

const categoryIcon = (cat) => {
  const icons = {
    Healthcare: '🏥', Infrastructure: '🏗️', Water: '💧',
    Food: '🌾', Education: '📚', Shelter: '🏠', Other: '📌'
  };
  return icons[cat] || '📌';
};

const StepBadge = ({ num, label, active, done }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 10,
    opacity: done || active ? 1 : 0.35,
    transition: 'opacity 0.4s',
  }}>
    <div style={{
      width: 32, height: 32, borderRadius: '50%',
      background: done ? 'var(--accent)' : active ? 'var(--accent2)' : 'var(--surface2)',
      border: `2px solid ${done ? 'var(--accent)' : active ? 'var(--accent2)' : 'var(--border)'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 700, fontFamily: 'Syne, sans-serif',
      color: done || active ? '#000' : 'var(--muted)',
      transition: 'all 0.4s',
    }}>
      {done ? '✓' : num}
    </div>
    <span style={{ fontSize: 13, fontWeight: 500, color: active ? 'var(--accent2)' : done ? 'var(--accent)' : 'var(--muted)', fontFamily: 'Syne, sans-serif' }}>
      {label}
    </span>
  </div>
);

const NeedCard = ({ need, matchInfo }) => (
  <div style={{
    background: 'var(--surface)',
    border: `1px solid var(--border)`,
    borderLeft: `4px solid ${urgencyColor(need.urgency_score)}`,
    borderRadius: 'var(--radius)',
    padding: '16px 20px',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'default',
  }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.4)'; }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 18 }}>{categoryIcon(need.category)}</span>
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14 }}>{need.title}</span>
      </div>
      {need.urgency_score && (
        <div style={{
          background: `${urgencyColor(need.urgency_score)}20`,
          border: `1px solid ${urgencyColor(need.urgency_score)}`,
          color: urgencyColor(need.urgency_score),
          borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 700, fontFamily: 'Syne, sans-serif',
          whiteSpace: 'nowrap',
        }}>
          ⚡ {need.urgency_score}/10
        </div>
      )}
    </div>
    <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
      <span style={{ background: 'var(--surface2)', borderRadius: 6, padding: '2px 8px', fontSize: 11, color: 'var(--muted)' }}>
        📍 {need.location}
      </span>
      <span style={{ background: 'var(--surface2)', borderRadius: 6, padding: '2px 8px', fontSize: 11, color: 'var(--muted)' }}>
        👥 {need.affected_count?.toLocaleString()} affected
      </span>
      <span style={{ background: 'var(--surface2)', borderRadius: 6, padding: '2px 8px', fontSize: 11, color: 'var(--muted)' }}>
        {need.category}
      </span>
    </div>
    <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6, marginBottom: need.urgency_reason ? 8 : 0 }}>
      {need.description}
    </p>
    {need.urgency_reason && (
      <p style={{ fontSize: 11, color: '#fb923c', fontStyle: 'italic', marginBottom: matchInfo ? 8 : 0 }}>
        ⚠️ {need.urgency_reason}
      </p>
    )}
    {matchInfo && (
      <div style={{
        marginTop: 10, padding: '10px 12px',
        background: 'rgba(74,222,128,0.07)',
        border: '1px solid rgba(74,222,128,0.2)',
        borderRadius: 8,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
            ✅ {matchInfo.volunteer_name}
          </span>
          <span style={{ fontSize: 11, color: 'var(--accent)', background: 'rgba(74,222,128,0.1)', padding: '1px 8px', borderRadius: 12 }}>
            {matchInfo.match_score}% match
          </span>
        </div>
        <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{matchInfo.match_reason}</p>
      </div>
    )}
  </div>
);

const VolunteerCard = ({ vol }) => (
  <div style={{
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    padding: '12px 16px',
    display: 'flex', alignItems: 'center', gap: 12,
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: '50%',
      background: 'linear-gradient(135deg, var(--accent2), var(--accent))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 14, fontWeight: 700, color: '#000', flexShrink: 0,
    }}>
      {vol.name.charAt(0)}
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontWeight: 600, fontSize: 13, fontFamily: 'Syne, sans-serif', marginBottom: 2 }}>{vol.name}</div>
      <div style={{ fontSize: 11, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {vol.skills} · {vol.location}
      </div>
    </div>
  </div>
);

export default function App() {
  const [rawText, setRawText] = useState(SAMPLE_TEXT);
  const [needs, setNeeds] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0); // 0=idle,1=structuring,2=prioritising,3=matching,4=done
  const [error, setError] = useState(null);
  const [volunteers, setVolunteers] = useState(SAMPLE_VOLUNTEERS);
  const [showVolunteers, setShowVolunteers] = useState(false);

  const processAll = async () => {
    if (!rawText.trim()) return;
    setLoading(true);
    setError(null);
    setNeeds([]);
    setMatches([]);

    try {
      setStep(1);
      const res1 = await axios.post(`${API_BASE}/structure`, { text: rawText });
      const structuredNeeds = res1.data.needs || [];

      setStep(2);
      const res2 = await axios.post(`${API_BASE}/prioritise`, { needs: structuredNeeds });
      const prioritised = res2.data.needs || [];
      setNeeds(prioritised);

      setStep(3);
      const res3 = await axios.post(`${API_BASE}/match`, { needs: prioritised, volunteers });
      setMatches(res3.data.matches || []);

      setStep(4);
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Unknown error';
      setError(msg);
      setStep(0);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setNeeds([]); setMatches([]); setStep(0); setError(null); };

  const getMatchForNeed = (need) =>
    matches.find(m => m.need_id === need.need_id || m.need_title === need.title);

  const stepLabels = ['Extract Needs', 'Score Urgency', 'Match Volunteers'];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>

      {/* Header */}
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 64,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #4ade80, #22d3ee)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18,
          }}>🌍</div>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>
              VolunteerAI
            </div>
            <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Humanitarian Dispatch System
            </div>
          </div>
        </div>

        {/* Pipeline steps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {stepLabels.map((label, i) => (
            <React.Fragment key={i}>
              <StepBadge num={i+1} label={label} active={step === i+1} done={step > i+1 || step === 4} />
              {i < 2 && <div style={{ width: 24, height: 1, background: 'var(--border)' }} />}
            </React.Fragment>
          ))}
        </div>
      </header>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 40px' }}>

        {/* Error Banner */}
        {error && (
          <div style={{
            background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
            borderRadius: 'var(--radius)', padding: '14px 20px', marginBottom: 24,
            color: '#f87171', fontSize: 13, display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span>⚠️</span>
            <div>
              <strong>Error:</strong> {error}
              {error.includes('GEMINI_API_KEY') && <div style={{marginTop:4, fontSize:12}}>Please add your Gemini API key to <code style={{background:'rgba(255,255,255,0.1)',padding:'1px 5px',borderRadius:4}}>backend/.env</code></div>}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

          {/* LEFT PANEL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Input card */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', padding: 24,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15 }}>
                  Field Report
                </h2>
                <button
                  onClick={() => setRawText(SAMPLE_TEXT)}
                  style={{
                    background: 'var(--surface2)', border: '1px solid var(--border)',
                    color: 'var(--muted)', borderRadius: 8, padding: '4px 12px',
                    fontSize: 11, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  Load Sample
                </button>
              </div>
              <textarea
                value={rawText}
                onChange={e => setRawText(e.target.value)}
                placeholder="Paste field report or NGO notes here..."
                style={{
                  width: '100%', height: 200, background: 'var(--surface2)',
                  border: '1px solid var(--border)', borderRadius: 10,
                  padding: 16, color: 'var(--text)', fontSize: 13,
                  lineHeight: 1.7, resize: 'vertical', fontFamily: 'DM Sans, sans-serif',
                  outline: 'none',
                }}
              />

              <button
                onClick={processAll}
                disabled={loading || !rawText.trim()}
                style={{
                  width: '100%', marginTop: 14, padding: '13px 0',
                  background: loading ? 'var(--surface2)' : 'linear-gradient(135deg, #4ade80, #22d3ee)',
                  border: 'none', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14,
                  color: loading ? 'var(--muted)' : '#000',
                  transition: 'all 0.3s', letterSpacing: '0.02em',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                {loading ? (
                  <>
                    <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
                    {step === 1 ? 'Extracting needs...' : step === 2 ? 'Scoring urgency...' : 'Matching volunteers...'}
                  </>
                ) : (
                  <>⚡ Run AI Pipeline</>
                )}
              </button>

              {step === 4 && (
                <button
                  onClick={reset}
                  style={{
                    width: '100%', marginTop: 8, padding: '10px 0',
                    background: 'transparent', border: '1px solid var(--border)',
                    borderRadius: 10, cursor: 'pointer', color: 'var(--muted)',
                    fontFamily: 'DM Sans, sans-serif', fontSize: 13,
                  }}
                >
                  Reset
                </button>
              )}
            </div>

            {/* Volunteers panel */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius)', overflow: 'hidden',
            }}>
              <button
                onClick={() => setShowVolunteers(!showVolunteers)}
                style={{
                  width: '100%', padding: '16px 20px', background: 'none', border: 'none',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  cursor: 'pointer', color: 'var(--text)',
                }}
              >
                <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14 }}>
                  👥 Volunteers ({volunteers.length})
                </span>
                <span style={{ color: 'var(--muted)', fontSize: 12 }}>{showVolunteers ? '▲ Hide' : '▼ Show'}</span>
              </button>
              {showVolunteers && (
                <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {volunteers.map((v, i) => <VolunteerCard key={i} vol={v} />)}
                </div>
              )}
            </div>

            {/* Stats bar */}
            {step === 4 && (
              <div style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: '16px 20px',
                display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12,
              }}>
                {[
                  { label: 'Needs Found', value: needs.length, color: 'var(--accent2)' },
                  { label: 'High Urgency', value: needs.filter(n => n.urgency_score >= 8).length, color: 'var(--danger)' },
                  { label: 'Matched', value: matches.length, color: 'var(--accent)' },
                ].map((s, i) => (
                  <div key={i} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 28, fontFamily: 'Syne, sans-serif', fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 10, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT PANEL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {needs.length === 0 && step === 0 && (
              <div style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', padding: 48,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                textAlign: 'center', minHeight: 300,
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🗺️</div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: 8, fontSize: 16 }}>
                  Awaiting Field Data
                </h3>
                <p style={{ color: 'var(--muted)', fontSize: 13, maxWidth: 260, lineHeight: 1.6 }}>
                  Paste a field report or NGO notes on the left, then click Run AI Pipeline to extract, prioritise and match needs.
                </p>
              </div>
            )}

            {needs.length > 0 && (
              <div>
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, marginBottom: 12 }}>
                  📋 Needs & Assignments
                  <span style={{ marginLeft: 8, color: 'var(--muted)', fontWeight: 400, fontSize: 12 }}>
                    sorted by urgency
                  </span>
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[...needs]
                    .sort((a, b) => (b.urgency_score || 0) - (a.urgency_score || 0))
                    .map((need, i) => (
                      <NeedCard key={need.need_id || i} need={need} matchInfo={getMatchForNeed(need)} />
                    ))
                  }
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        textarea:focus { border-color: var(--accent2) !important; box-shadow: 0 0 0 3px rgba(34,211,238,0.1); }
        * { scrollbar-width: thin; scrollbar-color: var(--surface2) transparent; }
      `}</style>
    </div>
  );
}
