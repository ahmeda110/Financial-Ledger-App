import React from 'react';

// ── CSS variable helper ──
export const v = (t: string) => `var(--${t})`;

// ══════════════════════════════════════════
// Card
// ══════════════════════════════════════════
export const Card: React.FC<{
  children: React.ReactNode;
  glow?: 'green' | 'red' | 'none';
  accent?: string;
  glass?: boolean;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}> = ({ children, glow='none', accent, glass=false, style, className, onClick, hover=false }) => {
  const [hovered, setHovered] = React.useState(false);
  const glowShadow = glow==='green' ? v('shadow-accent') : glow==='red' ? v('shadow-red') : 'none';
  return (
    <div onClick={onClick} className={className}
      onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
      style={{
        background: glass ? v('glass') : v('surface'),
        backdropFilter: glass ? 'blur(20px)' : undefined,
        border: `1px solid ${hovered&&hover ? v('border-2') : v('border')}`,
        borderRadius: v('radius-lg'),
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
        transition: `all var(--trans)`,
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: hovered&&hover ? glowShadow : 'none',
        ...style,
      }}>
      {accent && <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:accent,borderRadius:'14px 14px 0 0'}}/>}
      {children}
    </div>
  );
};

// ══════════════════════════════════════════
// GlowCard — card with animated glow border
// ══════════════════════════════════════════
export const GlowCard: React.FC<{
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, color = 'var(--accent)', style }) => (
  <div style={{
    position: 'relative', borderRadius: v('radius-xl'), padding: 1,
    background: `linear-gradient(135deg, ${color}33, transparent 50%, ${color}22)`,
    ...style,
  }}>
    <div style={{ background: v('surface'), borderRadius: 'calc(var(--radius-xl) - 1px)', height: '100%' }}>
      {children}
    </div>
  </div>
);

// ══════════════════════════════════════════
// Button
// ══════════════════════════════════════════
type BtnVariant = 'primary'|'ghost'|'danger'|'outline'|'icon'|'accent-ghost';
type BtnSize    = 'xs'|'sm'|'md'|'lg';

export const Btn: React.FC<{
  children: React.ReactNode;
  variant?: BtnVariant;
  size?: BtnSize;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: React.CSSProperties;
  title?: string;
  type?: 'button'|'submit';
  fullWidth?: boolean;
}> = ({ children, variant='primary', size='md', onClick, disabled, loading, style, title, type='button', fullWidth }) => {
  const vMap: Record<BtnVariant, React.CSSProperties> = {
    primary:      { background:v('accent'),      color:'#000',           border:'none',                         fontWeight:700 },
    ghost:        { background:v('surface-2'),   color:v('text-2'),      border:`1px solid ${v('border')}`,     fontWeight:500 },
    danger:       { background:v('red-glow'),    color:v('red'),         border:`1px solid ${v('red-dim')}33`,  fontWeight:500 },
    outline:      { background:'transparent',    color:v('accent'),      border:`1px solid ${v('accent')}`,     fontWeight:600 },
    'accent-ghost':{ background:v('accent-glow'),color:v('accent'),      border:`1px solid ${v('accent')}33`,   fontWeight:600 },
    icon:         { background:'transparent',    color:v('text-2'),      border:'none',                         fontWeight:400, padding:6 },
  };
  const sMap: Record<BtnSize, React.CSSProperties> = {
    xs: { padding:'3px 10px',  fontSize:11, borderRadius:v('radius-sm'), gap:4  },
    sm: { padding:'6px 13px',  fontSize:12, borderRadius:v('radius-sm'), gap:5  },
    md: { padding:'8px 17px',  fontSize:13, borderRadius:v('radius'),    gap:6  },
    lg: { padding:'12px 24px', fontSize:14, borderRadius:v('radius-lg'), gap:7  },
  };
  return (
    <button type={type} title={title} onClick={onClick} disabled={disabled||loading}
      style={{
        display:'inline-flex', alignItems:'center', justifyContent:'center',
        fontFamily:v('font'), cursor:disabled||loading?'not-allowed':'pointer',
        transition:`all var(--trans)`, opacity:disabled?0.4:1, whiteSpace:'nowrap',
        width: fullWidth?'100%':undefined, letterSpacing:'0.2px',
        ...vMap[variant], ...sMap[size], ...style,
      }}>
      {loading && <Spinner size={13}/>}
      {children}
    </button>
  );
};

// ══════════════════════════════════════════
// Input
// ══════════════════════════════════════════
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }>
(({ label, error, style, ...props }, ref) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
    {label && <label style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.2px', color:v('text-2') }}>{label}</label>}
    <input ref={ref} {...props} style={{
      width:'100%', background:v('surface-2'), border:`1px solid ${error ? v('red') : v('border')}`,
      borderRadius:v('radius'), padding:'9px 12px', color:v('text'), fontSize:14,
      fontFamily:v('font'), outline:'none', transition:`border-color var(--trans)`, ...style,
    }}
      onFocus={e=>{e.target.style.borderColor=v('accent');}}
      onBlur={e=>{e.target.style.borderColor=error?v('red'):v('border');}}
    />
    {error && <span style={{ fontSize:11, color:v('red') }}>{error}</span>}
  </div>
));
Input.displayName = 'Input';

// ══════════════════════════════════════════
// Select
// ══════════════════════════════════════════
export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> =
({ label, children, style, ...props }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
    {label && <label style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.2px', color:v('text-2') }}>{label}</label>}
    <select {...props} style={{
      width:'100%', background:v('surface-2'), border:`1px solid ${v('border')}`,
      borderRadius:v('radius'), padding:'9px 12px', color:v('text'), fontSize:14,
      fontFamily:v('font'), outline:'none', cursor:'pointer', transition:`border-color var(--trans)`, ...style,
    }}
      onFocus={e=>{e.target.style.borderColor=v('accent');}}
      onBlur={e=>{e.target.style.borderColor=v('border');}}
    >{children}</select>
  </div>
);

// ══════════════════════════════════════════
// Badge
// ══════════════════════════════════════════
type BadgeVariant = 'default'|'success'|'danger'|'warning'|'accent'|'purple';
export const Badge: React.FC<{ children: React.ReactNode; variant?: BadgeVariant; dot?: boolean }> =
({ children, variant='default', dot }) => {
  const s: Record<BadgeVariant, React.CSSProperties> = {
    default:  { background:v('surface-3'),   color:v('text-2') },
    success:  { background:v('accent-glow'), color:v('accent') },
    danger:   { background:v('red-glow'),    color:v('red')    },
    warning:  { background:'rgba(245,158,11,.12)', color:v('yellow') },
    accent:   { background:v('accent-glow'), color:v('accent') },
    purple:   { background:'rgba(139,92,246,.12)', color:v('purple') },
  };
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 8px',
      borderRadius:v('radius-full'), fontSize:11, fontWeight:700, letterSpacing:'0.4px', ...s[variant] }}>
      {dot && <span style={{ width:5, height:5, borderRadius:'50%', background:'currentColor', flexShrink:0 }}/>}
      {children}
    </span>
  );
};

// ══════════════════════════════════════════
// ProgressBar
// ══════════════════════════════════════════
export const ProgressBar: React.FC<{
  value: number; color?: string; height?: number;
  animated?: boolean; label?: string;
}> = ({ value, color, height=5, animated=true, label }) => {
  const pct = Math.min(Math.max(value,0),100);
  const c   = color ?? (pct>=100?v('red'):pct>=80?v('yellow'):v('accent'));
  return (
    <div>
      {label && (
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, fontSize:11, color:v('text-2') }}>
          <span>{label}</span><span className="num">{pct.toFixed(0)}%</span>
        </div>
      )}
      <div style={{ height, background:v('surface-3'), borderRadius:v('radius-full'), overflow:'hidden' }}>
        <div style={{
          height:'100%', width:`${pct}%`, background:c,
          borderRadius:v('radius-full'), boxShadow: pct>0&&c===v('accent')?`0 0 8px ${v('accent')}66`:'none',
          transition: animated ? 'width .8s cubic-bezier(0.22,1,0.36,1)' : 'none',
        }}/>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════
// Spinner
// ══════════════════════════════════════════
export const Spinner: React.FC<{ size?: number; color?: string }> = ({ size=18, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color||'currentColor'}
    strokeWidth={2.5} style={{ animation:'spin .7s linear infinite', flexShrink:0 }}>
    <circle cx={12} cy={12} r={10} strokeOpacity={.15}/>
    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round"/>
  </svg>
);

// ══════════════════════════════════════════
// EmptyState
// ══════════════════════════════════════════
export const EmptyState: React.FC<{
  icon?: string; title: string; sub?: string; action?: React.ReactNode;
}> = ({ icon='◈', title, sub, action }) => (
  <div style={{ textAlign:'center', padding:'52px 24px', color:v('text-2') }}>
    <div style={{ fontSize:36, marginBottom:14, opacity:.4, fontFamily:v('font-mono') }}>{icon}</div>
    <div style={{ fontSize:15, fontWeight:600, color:v('text'), marginBottom:5 }}>{title}</div>
    {sub && <div style={{ fontSize:13 }}>{sub}</div>}
    {action && <div style={{ marginTop:18 }}>{action}</div>}
  </div>
);

// ══════════════════════════════════════════
// SectionHeader
// ══════════════════════════════════════════
export const SectionHeader: React.FC<{
  label: string; action?: React.ReactNode; mono?: boolean;
}> = ({ label, action, mono }) => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
    <span style={{
      fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'2px',
      color:v('text-2'), fontFamily: mono?v('font-mono'):undefined
    }}>{label}</span>
    {action}
  </div>
);

// ══════════════════════════════════════════
// StatCard — the signature metric card
// ══════════════════════════════════════════
export const StatCard: React.FC<{
  label: string; value: string; sub?: string;
  color?: string; accent?: string; trend?: 'up'|'down'|'neutral';
  icon?: React.ReactNode;
}> = ({ label, value, sub, color, accent, trend, icon }) => {
  const trendColor = trend==='up' ? v('accent') : trend==='down' ? v('red') : v('text-2');
  return (
    <Card accent={accent} hover style={{ cursor:'default' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1.5px', color:v('text-2'), marginBottom:12 }}>{label}</div>
          <div className="num" style={{ fontSize:22, fontWeight:600, color: color??v('text'), letterSpacing:'-0.5px', marginBottom:4, overflow:'hidden', textOverflow:'ellipsis' }}>{value}</div>
          {sub && <div style={{ fontSize:11, color:trendColor }}>{sub}</div>}
        </div>
        {icon && <div style={{ width:36, height:36, borderRadius:10, background:v('surface-3'), display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginLeft:12 }}>{icon}</div>}
      </div>
    </Card>
  );
};

// ══════════════════════════════════════════
// Divider
// ══════════════════════════════════════════
export const Divider: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ height:1, background:v('border'), ...style }}/>
);

// ══════════════════════════════════════════
// ChartTooltip — custom recharts tooltip
// ══════════════════════════════════════════
export const ChartTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{name?:string; value?:number; color?:string}>;
  label?: string;
  formatter?: (v:number) => string;
}> = ({ active, payload, label, formatter }) => {
  const fmt = formatter ?? ((n:number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n));
  if (!active||!payload?.length) return null;
  return (
    <div style={{ background:v('surface-2'), border:`1px solid ${v('border-2')}`,
      borderRadius:v('radius'), padding:'9px 13px', fontSize:13, boxShadow:v('shadow'), minWidth:120 }}>
      {label && <div style={{ color:v('text-2'), fontSize:11, marginBottom:5, fontFamily:v('font-mono') }}>{label}</div>}
      {payload.map((p,i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:7, marginBottom: i<payload.length-1?3:0 }}>
          <div style={{ width:7, height:7, borderRadius:'50%', background:p.color, flexShrink:0 }}/>
          <span style={{ color:v('text-2'), fontSize:11, flex:1 }}>{p.name}</span>
          <span className="num" style={{ color:p.color??v('text'), fontWeight:600 }}>{fmt(p.value??0)}</span>
        </div>
      ))}
    </div>
  );
};

// ══════════════════════════════════════════
// TabBar
// ══════════════════════════════════════════
export const TabBar: React.FC<{
  options: string[];
  value: string;
  onChange: (v: string) => void;
}> = ({ options, value, onChange }) => (
  <div style={{ display:'flex', gap:2, padding:3, background:v('surface-2'),
    border:`1px solid ${v('border')}`, borderRadius:v('radius'), width:'fit-content' }}>
    {options.map(o => (
      <button key={o} onClick={()=>onChange(o)} style={{
        padding:'5px 14px', borderRadius:'calc(var(--radius) - 2px)',
        border:'none', background: o===value?v('surface-4'):'transparent',
        color: o===value?v('text'):v('text-2'),
        fontSize:12, fontWeight: o===value?600:400,
        fontFamily:v('font'), cursor:'pointer', transition:`all var(--trans)`,
        boxShadow: o===value?`0 1px 4px rgba(0,0,0,.3)`:'none',
      }}>{o}</button>
    ))}
  </div>
);

// ══════════════════════════════════════════
// NumberTicker — animated counter
// ══════════════════════════════════════════
export const NumberTicker: React.FC<{ value: number; prefix?: string; suffix?: string; decimals?: number }> = ({ value, prefix='', suffix='', decimals=2 }) => {
  const [displayed, setDisplayed] = React.useState(0);
  React.useEffect(() => {
    const start = Date.now();
    const duration = 900;
    const from = displayed;
    const raf = (id: number) => id;
    let animId: number;
    const tick = () => {
      const elapsed = Date.now()-start;
      const progress = Math.min(elapsed/duration, 1);
      const ease = 1-Math.pow(1-progress, 4);
      setDisplayed(from + (value-from)*ease);
      if (progress < 1) animId = requestAnimationFrame(tick);
    };
    animId = raf(requestAnimationFrame(tick));
    return () => cancelAnimationFrame(animId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <span>{prefix}{displayed.toFixed(decimals)}{suffix}</span>;
};
