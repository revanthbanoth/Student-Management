import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

const CountUp = ({ value = 0, suffix = '' }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.5 });
    const reduceMotion = useReducedMotion();
    const [display, setDisplay] = useState(value);

    useEffect(() => {
        if (!inView || reduceMotion || value === 0) {
            setDisplay(value);
            return;
        }
        const duration = 600;
        const start = performance.now();
        let rafId = 0;

        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(eased * value));
            if (progress < 1) rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [inView, reduceMotion, value]);

    return (
        <span ref={ref} className="tabular-nums">
            {display}{suffix}
        </span>
    );
};

export default CountUp;
