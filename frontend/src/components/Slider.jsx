    'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';

    import { useState } from 'react';

    export default function Slider({ images = [], height = '300px', style, ...rest }) {
    const [i, setI] = useState(0);
    const n = images.length;
    const go = (d) => (e) => { e.stopPropagation(); setI((i + d + n) % n); };
    const btn = { position: 'absolute', top: '45%', padding: '4px 12px', background: 'rgba(0,0,0,.5)', color: '#fff', borderRadius: 4 };
    return (
        <div {...rest} style={{ ...style, position: 'relative', height, overflow: 'hidden', background: '#f3f4f6' }}>
        {n ? <img src={images[i % n]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <p style={{ textAlign: 'center', paddingTop: 40, color: '#666' }}>Add slider images</p>}
        {n > 1 && <><button type="button" onClick={go(-1)} style={{ ...btn, left: 8 }} aria-label="Previous"><ChevronLeft size={18} /></button><button type="button" onClick={go(1)} style={{ ...btn, right: 8 }} aria-label="Next"><ChevronRight size={18} /></button></>}
        </div>
    );
    }
