import React from 'react';

const PARTICLES = [
  { tx: '-110px', ty: '-95px', rot: '-210deg', color: '#B7FF00', size: 8, delay: '0s' },
  { tx: '-75px', ty: '-130px', rot: '180deg', color: '#F4F7F2', size: 7, delay: '0.03s' },
  { tx: '-35px', ty: '-145px', rot: '-140deg', color: '#7AE7C7', size: 9, delay: '0.05s' },
  { tx: '12px', ty: '-150px', rot: '260deg', color: '#B7FF00', size: 8, delay: '0.02s' },
  { tx: '58px', ty: '-135px', rot: '200deg', color: '#9CC7FF', size: 7, delay: '0.06s' },
  { tx: '98px', ty: '-105px', rot: '-230deg', color: '#B7FF00', size: 9, delay: '0.04s' },
  { tx: '120px', ty: '-60px', rot: '160deg', color: '#F4F7F2', size: 6, delay: '0.07s' },
  { tx: '-125px', ty: '-55px', rot: '-180deg', color: '#D7B4FF', size: 7, delay: '0.05s' },
  { tx: '-55px', ty: '-100px', rot: '220deg', color: '#B7FF00', size: 6, delay: '0.08s' },
  { tx: '48px', ty: '-95px', rot: '-190deg', color: '#7AE7C7', size: 6, delay: '0.09s' },
  { tx: '0px', ty: '-120px', rot: '120deg', color: '#B7FF00', size: 10, delay: '0.01s' },
  { tx: '82px', ty: '-75px', rot: '250deg', color: '#D7B4FF', size: 7, delay: '0.06s' },
];

export default function ConfettiBurst({ active }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-hidden">
      {PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={{
            '--tx': p.tx,
            '--ty': p.ty,
            '--rot': p.rot,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animation: `confettiFall 1.05s cubic-bezier(0.16, 1, 0.3, 1) ${p.delay} forwards`,
          }}
          className="absolute rounded-[2px]"
        />
      ))}
    </div>
  );
}
