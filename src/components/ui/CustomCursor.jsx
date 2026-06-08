import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import '../../styles/CustomCursor.scss';

const CustomCursor = () => {
    const cursorDot = useRef(null);
    const cursorRing = useRef(null);
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    useEffect(() => {
        // Detect touch devices - don't show custom cursor on mobile
        const checkTouch = () => {
            setIsTouchDevice(window.matchMedia('(hover: none) and (pointer: coarse)').matches);
        };
        checkTouch();
        window.addEventListener('resize', checkTouch);

        if (isTouchDevice) return;

        // Make default cursor invisible on body
        document.body.classList.add('hide-default-cursor');

        const moveCursor = (e) => {
            const { clientX, clientY } = e;
            
            // Dot follows instantly
            gsap.to(cursorDot.current, {
                x: clientX,
                y: clientY,
                duration: 0,
            });

            // Ring follows with slight delay
            gsap.to(cursorRing.current, {
                x: clientX,
                y: clientY,
                duration: 0.15,
                ease: "power2.out"
            });
        };

        const handleHover = (e) => {
            const target = e.target;
            const isClickable = 
                target.tagName.toLowerCase() === 'a' ||
                target.tagName.toLowerCase() === 'button' ||
                target.closest('a') ||
                target.closest('button') ||
                target.classList.contains('interactive');

            if (isClickable) {
                gsap.to(cursorRing.current, {
                    scale: 1.5,
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    duration: 0.2
                });
                gsap.to(cursorDot.current, {
                    scale: 0.5,
                    duration: 0.2
                });
            }
        };

        const handleHoverOut = () => {
            gsap.to(cursorRing.current, {
                scale: 1,
                backgroundColor: 'transparent',
                duration: 0.2
            });
            gsap.to(cursorDot.current, {
                scale: 1,
                duration: 0.2
            });
        };
        
        // Hide cursor when leaving window
        const handleMouseLeave = () => {
            gsap.to([cursorDot.current, cursorRing.current], { opacity: 0, duration: 0.2 });
        };
        const handleMouseEnter = () => {
            gsap.to([cursorDot.current, cursorRing.current], { opacity: 1, duration: 0.2 });
        };

        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mouseover', handleHover);
        window.addEventListener('mouseout', handleHoverOut);
        document.addEventListener('mouseleave', handleMouseLeave);
        document.addEventListener('mouseenter', handleMouseEnter);

        return () => {
            window.removeEventListener('resize', checkTouch);
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mouseover', handleHover);
            window.removeEventListener('mouseout', handleHoverOut);
            document.removeEventListener('mouseleave', handleMouseLeave);
            document.removeEventListener('mouseenter', handleMouseEnter);
            document.body.classList.remove('hide-default-cursor');
        };
    }, [isTouchDevice]);

    if (isTouchDevice) return null;

    return (
        <div className="custom-cursor-container">
            <div ref={cursorRing} className="cursor-ring"></div>
            <div ref={cursorDot} className="cursor-dot"></div>
        </div>
    );
};

export default CustomCursor;
