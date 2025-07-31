'use client';

import React, { useEffect, useRef, useState } from "react";

const GRID_SIZE = 40; // px, matches your grid
const NUM_LIGHTS = 5;
const COLOR = "#AFF9E6";
const ANIMATION_DURATION = 2; // seconds (min)
const ANIMATION_DURATION_VARIANCE = 6; // seconds (max-min) - much more variance

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomDirection() {
  return Math.random() > 0.5 ? 1 : -1;
}

function getRandomAxis() {
  return Math.random() > 0.5 ? "x" : "y";
}

function getAvailableGridLine(
  axis: "x" | "y", 
  width: number, 
  height: number, 
  occupiedLines: Set<string>
) {
  const maxLines = axis === "x" 
    ? Math.floor(height / GRID_SIZE) 
    : Math.floor(width / GRID_SIZE);
  
  const availableLines: number[] = [];
  
  for (let i = 0; i <= maxLines; i++) {
    const lineKey = `${axis}-${i * GRID_SIZE}`;
    if (!occupiedLines.has(lineKey)) {
      availableLines.push(i * GRID_SIZE);
    }
  }
  
  if (availableLines.length === 0) {
    // If no lines available, return a random one (fallback)
    return getRandomInt(0, maxLines) * GRID_SIZE;
  }
  
  return availableLines[Math.floor(Math.random() * availableLines.length)];
}

interface Light {
  id: number;
  axis: "x" | "y";
  line: number;
  direction: 1 | -1;
  duration: number;
  start: number;
}

const GridLights: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lights, setLights] = useState<Light[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Set up grid lights
  useEffect(() => {
    function updateDimensions() {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    }
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Initialize lights
  useEffect(() => {
    if (!dimensions.width || !dimensions.height) return;
    
    const occupiedLines = new Set<string>();
    const newLights: Light[] = [];
    
    for (let i = 0; i < NUM_LIGHTS; i++) {
      const axis = getRandomAxis();
      const line = getAvailableGridLine(axis, dimensions.width, dimensions.height, occupiedLines);
      const direction = getRandomDirection() as 1 | -1;
      const duration = ANIMATION_DURATION + Math.random() * ANIMATION_DURATION_VARIANCE;
      const start = Date.now();
      
      // Mark this line as occupied
      occupiedLines.add(`${axis}-${line}`);
      
      newLights.push({ id: i, axis, line, direction, duration, start });
    }
    
    setLights(newLights);
    // eslint-disable-next-line
  }, [dimensions.width, dimensions.height]);

  // Animation loop
  useEffect(() => {
    if (!dimensions.width || !dimensions.height) return;
    let animationFrame: number;
    function animate() {
      setLights((prev) => {
        const occupiedLines = new Set<string>();
        const updatedLights: Light[] = [];
        
        // First pass: collect currently occupied lines
        prev.forEach(light => {
          const elapsed = (Date.now() - light.start) / 1000;
          if (elapsed <= light.duration) {
            occupiedLines.add(`${light.axis}-${light.line}`);
            updatedLights.push(light);
          }
        });
        
        // Second pass: reset finished lights with new unoccupied lines
        prev.forEach(light => {
          const elapsed = (Date.now() - light.start) / 1000;
          if (elapsed > light.duration) {
            const axis = getRandomAxis();
            const line = getAvailableGridLine(axis, dimensions.width, dimensions.height, occupiedLines);
            const direction = getRandomDirection() as 1 | -1;
            const duration = ANIMATION_DURATION + Math.random() * ANIMATION_DURATION_VARIANCE;
            const start = Date.now();
            
            // Mark this line as occupied
            occupiedLines.add(`${axis}-${line}`);
            
            updatedLights.push({ ...light, axis, line, direction, duration, start });
          }
        });
        
        return updatedLights;
      });
      animationFrame = requestAnimationFrame(animate);
    }
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
    // eslint-disable-next-line
  }, [dimensions.width, dimensions.height]);

  // Render
  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      {lights.map((light) => {
        const elapsed = (Date.now() - light.start) / 1000;
        const progress = Math.min(elapsed / light.duration, 1);
        let x = 0,
          y = 0;
        if (light.axis === "x") {
          // Move left to right or right to left
          x =
            light.direction === 1
              ? progress * dimensions.width
              : (1 - progress) * dimensions.width;
          y = light.line;
        } else {
          // Move top to bottom or bottom to top
          x = light.line;
          y =
            light.direction === 1
              ? progress * dimensions.height
              : (1 - progress) * dimensions.height;
        }
        // Grid line width is 2px, so light diameter is 4px
        const LIGHT_SIZE = 2;
        const LIGHT_RADIUS = LIGHT_SIZE / 2;
        return (
          <div
            key={light.id}
            style={{
              position: "absolute",
              left: x - LIGHT_RADIUS,
              top: y - LIGHT_RADIUS,
              width: LIGHT_SIZE,
              height: LIGHT_SIZE,
              borderRadius: "50%",
              background: COLOR,
              boxShadow: `0 0 4px 1px ${COLOR}, 0 0 8px 2px ${COLOR}55`,
              opacity: 0.595,
              pointerEvents: "none",
              transition: "none",
            }}
          />
        );
      })}
    </div>
  );
};

export default GridLights; 