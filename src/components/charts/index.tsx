import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { ChartTooltip } from '@/components/ui';

// ── CashFlowChart ──────────────────────────────────────
export const CashFlowChart: React.FC<{
  data: Array<{day:number;income:number;expenses:number}>;
  height?: number;
}> = ({ data, height=190 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data} margin={{top:4,right:4,bottom:0,left:-20}}>
      <defs>
        <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%"  stopColor="#00ff87" stopOpacity={.25}/>
          <stop offset="95%" stopColor="#00ff87" stopOpacity={0}/>
        </linearGradient>
        <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%"  stopColor="#ff4560" stopOpacity={.2}/>
          <stop offset="95%" stopColor="#ff4560" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
      <XAxis dataKey="day" tick={{fontSize:10,fill:'var(--text-3)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} interval={4}/>
      <YAxis tick={{fontSize:10,fill:'var(--text-3)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/>
      <Tooltip content={<ChartTooltip/>}/>
      <Area dataKey="income"   name="Income"   type="monotone" stroke="#00ff87" fill="url(#ig)" strokeWidth={2} dot={false}/>
      <Area dataKey="expenses" name="Expenses" type="monotone" stroke="#ff4560" fill="url(#eg)" strokeWidth={2} dot={false}/>
    </AreaChart>
  </ResponsiveContainer>
);

// ── IncomeExpenseBar ──────────────────────────────────
export const IncomeExpenseBar: React.FC<{
  data: Array<{label:string;income:number;expenses:number}>;
  height?: number;
}> = ({ data, height=220 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} barGap={3} barCategoryGap="32%">
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
      <XAxis dataKey="label" tick={{fontSize:11,fill:'var(--text-2)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={l=>l.split(' ')[0]}/>
      <YAxis tick={{fontSize:10,fill:'var(--text-3)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
      <Tooltip content={<ChartTooltip/>}/>
      <Bar dataKey="income"   name="Income"   fill="#00ff87" radius={[4,4,0,0]} barSize={12}/>
      <Bar dataKey="expenses" name="Expenses" fill="#ff4560" radius={[4,4,0,0]} barSize={12} opacity={0.85}/>
    </BarChart>
  </ResponsiveContainer>
);

// ── NetWorthLine ──────────────────────────────────────
export const NetWorthLine: React.FC<{
  data: Array<{label:string;nw:number}>;
  height?: number;
}> = ({ data, height=180 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data}>
      <defs>
        <linearGradient id="nwg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%"  stopColor="#00ff87" stopOpacity={.2}/>
          <stop offset="95%" stopColor="#00ff87" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
      <XAxis dataKey="label" tick={{fontSize:11,fill:'var(--text-2)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={l=>l.split(' ')[0]}/>
      <YAxis tick={{fontSize:10,fill:'var(--text-3)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
      <Tooltip content={<ChartTooltip/>}/>
      <Area type="monotone" dataKey="nw" name="Net Worth" stroke="#00ff87" fill="url(#nwg)" strokeWidth={2.5} dot={false}/>
    </AreaChart>
  </ResponsiveContainer>
);

// ── SavingsRateLine ───────────────────────────────────
export const SavingsRateLine: React.FC<{
  data: Array<{label:string;savingsRate:number}>;
  height?: number;
}> = ({ data, height=150 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
      <XAxis dataKey="label" tick={{fontSize:11,fill:'var(--text-2)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={l=>l.split(' ')[0]}/>
      <YAxis tick={{fontSize:10,fill:'var(--text-3)',fontFamily:'var(--font-mono)'}} axisLine={false} tickLine={false} tickFormatter={v=>`${v.toFixed(0)}%`}/>
      <Tooltip formatter={(v:number)=>`${v.toFixed(1)}%`}/>
      <Line type="monotone" dataKey="savingsRate" name="Savings Rate" stroke="#00ff87" strokeWidth={2.5} dot={{fill:'#00ff87',r:3,strokeWidth:0}} activeDot={{r:5}}/>
    </LineChart>
  </ResponsiveContainer>
);

// ── CategoryPie ───────────────────────────────────────
export const CategoryPie: React.FC<{
  data: Array<{category:string;total:number;color:string;percentage:number}>;
  height?: number;
}> = ({ data, height=160 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <PieChart>
      <Pie data={data.slice(0,7)} dataKey="total" cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={3} strokeWidth={0}>
        {data.slice(0,7).map((c,i)=><Cell key={i} fill={c.color}/>)}
      </Pie>
      <Tooltip formatter={(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(v)}/>
    </PieChart>
  </ResponsiveContainer>
);
