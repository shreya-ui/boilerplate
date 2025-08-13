import React, { useState, useEffect, useCallback } from 'react';
import './MeasurementTool.css';

interface Point {
  x: number;
  y: number;
}

interface ElementInfo {
  element: HTMLElement;
  rect: DOMRect;
  center: Point;
}

function MeasurementTool() {
  const [isActive, setIsActive] = useState(false);
  const [selectedElement, setSelectedElement] = useState<ElementInfo | null>(
    null,
  );
  const [hoverElement, setHoverElement] = useState<ElementInfo | null>(null);
  const [measurements, setMeasurements] = useState<{
    distance: number;
    horizontal: number;
    vertical: number;
  } | null>(null);
  const [elementMeasurements, setElementMeasurements] = useState<{
    width: number;
    height: number;
    left: number;
    top: number;
  } | null>(null);

  const calculateDistance = useCallback((point1: Point, point2: Point) => {
    const dx = point2.x - point1.x;
    const dy = point2.y - point1.y;
    return {
      distance: Math.sqrt(dx * dx + dy * dy),
      horizontal: Math.abs(dx),
      vertical: Math.abs(dy),
    };
  }, []);

  const getElementInfo = useCallback((element: HTMLElement): ElementInfo => {
    const rect = element.getBoundingClientRect();
    return {
      element,
      rect,
      center: {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      },
    };
  }, []);

  const handleElementClick = useCallback(
    (event: MouseEvent) => {
      if (!isActive) return;

      event.preventDefault();
      event.stopPropagation();

      const target = event.target as HTMLElement;
      if (
        target &&
        target !== document.body &&
        target !== document.documentElement
      ) {
        const elementInfo = getElementInfo(target);
        setSelectedElement(elementInfo);

        // Calculate individual element measurements
        setElementMeasurements({
          width: Math.round(elementInfo.rect.width),
          height: Math.round(elementInfo.rect.height),
          left: Math.round(elementInfo.rect.left),
          top: Math.round(elementInfo.rect.top),
        });
      }
    },
    [isActive, getElementInfo],
  );

  const handleElementHover = useCallback(
    (event: MouseEvent) => {
      if (!isActive || !selectedElement) return;

      const target = event.target as HTMLElement;
      if (
        target &&
        target !== document.body &&
        target !== document.documentElement &&
        target !== selectedElement.element
      ) {
        const elementInfo = getElementInfo(target);
        setHoverElement(elementInfo);

        // Calculate distance between selected and hovered element
        const calculatedMeasurements = calculateDistance(
          selectedElement.center,
          elementInfo.center,
        );
        setMeasurements(calculatedMeasurements);
      } else {
        // Clear hover when not over a valid element
        setHoverElement(null);
        setMeasurements(null);
      }
    },
    [isActive, selectedElement, getElementInfo, calculateDistance],
  );

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      // Alt+Shift+M hotkey
      if (event.altKey && event.shiftKey && event.key === 'M') {
        event.preventDefault();
        setIsActive(!isActive);
      }

      // Escape to clear selection
      if (event.key === 'Escape' && isActive) {
        setSelectedElement(null);
        setHoverElement(null);
        setMeasurements(null);
      }
    },
    [isActive],
  );

  useEffect(() => {
    const handleMeasurementToggle = () => {
      setIsActive(!isActive);
    };

    // Listen for IPC message from main process
    if (window.electron?.ipcRenderer) {
      const cleanup = window.electron.ipcRenderer.on(
        'accaohnljoiaebphephigghihhpeknff',
        handleMeasurementToggle,
      );

      return cleanup;
    }
    return undefined;
  }, [isActive]);

  useEffect(() => {
    if (isActive) {
      document.body.style.cursor = 'crosshair';
      document.addEventListener('click', handleElementClick, true);
      document.addEventListener('mouseover', handleElementHover, true);
      document.addEventListener('keydown', handleKeyPress);
    } else {
      document.body.style.cursor = 'default';
      document.removeEventListener('click', handleElementClick, true);
      document.removeEventListener('mouseover', handleElementHover, true);
      document.removeEventListener('keydown', handleKeyPress);
      setSelectedElement(null);
      setHoverElement(null);
      setMeasurements(null);
      setElementMeasurements(null);
    }

    return () => {
      document.body.style.cursor = 'default';
      document.removeEventListener('click', handleElementClick, true);
      document.removeEventListener('mouseover', handleElementHover, true);
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [isActive, handleElementClick, handleElementHover, handleKeyPress]);

  if (!isActive) return null;

  return (
    <>
      {/* Individual element measurements when only one element is selected */}
      {selectedElement && !hoverElement && elementMeasurements && (
        <>
          {/* Width measurement - positioned at top */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left: selectedElement.rect.left + selectedElement.rect.width / 2,
              top: selectedElement.rect.top - 25,
              transform: 'translateX(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {elementMeasurements.width}
          </div>

          {/* Height measurement - positioned at right */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left: selectedElement.rect.right + 10,
              top: selectedElement.rect.top + selectedElement.rect.height / 2,
              transform: 'translateY(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {elementMeasurements.height}
          </div>

          {/* Left position - positioned at left */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left: selectedElement.rect.left - 50,
              top: selectedElement.rect.top + selectedElement.rect.height / 2,
              transform: 'translateY(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {elementMeasurements.left}
          </div>

          {/* Top position - positioned at bottom */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left: selectedElement.rect.left + selectedElement.rect.width / 2,
              top: selectedElement.rect.bottom + 10,
              transform: 'translateX(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {elementMeasurements.top}
          </div>
        </>
      )}

      {/* Multiple measurement boxes like original extension */}
      {selectedElement && hoverElement && measurements && (
        <>
          {/* Total distance measurement */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left:
                Math.min(selectedElement.center.x, hoverElement.center.x) +
                Math.abs(hoverElement.center.x - selectedElement.center.x) / 2,
              top:
                Math.min(selectedElement.center.y, hoverElement.center.y) +
                Math.abs(hoverElement.center.y - selectedElement.center.y) / 2 -
                30,
              transform: 'translateX(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {Math.round(measurements.distance)}px
          </div>

          {/* Horizontal distance measurement */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left:
                Math.min(selectedElement.center.x, hoverElement.center.x) +
                Math.abs(hoverElement.center.x - selectedElement.center.x) / 2,
              top:
                Math.min(selectedElement.center.y, hoverElement.center.y) +
                Math.abs(hoverElement.center.y - selectedElement.center.y) / 2 -
                10,
              transform: 'translateX(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {Math.round(Math.abs(measurements.horizontal))}px
          </div>

          {/* Vertical distance measurement */}
          <div
            className="measurement-box"
            style={{
              position: 'fixed',
              left:
                Math.min(selectedElement.center.x, hoverElement.center.x) +
                Math.abs(hoverElement.center.x - selectedElement.center.x) / 2,
              top:
                Math.min(selectedElement.center.y, hoverElement.center.y) +
                Math.abs(hoverElement.center.y - selectedElement.center.y) / 2 +
                10,
              transform: 'translateX(-50%)',
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '2px 6px',
              fontSize: '11px',
              fontFamily: 'Arial, sans-serif',
              border: '1px solid #cc0000',
              pointerEvents: 'none',
              zIndex: 10000,
            }}
          >
            {Math.round(Math.abs(measurements.vertical))}px
          </div>
        </>
      )}

      {/* Minimal element highlights - just borders */}
      {selectedElement && (
        <div
          className="element-outline selected"
          style={{
            position: 'fixed',
            left: selectedElement.rect.left,
            top: selectedElement.rect.top,
            width: selectedElement.rect.width,
            height: selectedElement.rect.height,
            pointerEvents: 'none',
            zIndex: 9998,
          }}
        />
      )}

      {hoverElement && (
        <div
          className="element-outline hover"
          style={{
            position: 'fixed',
            left: hoverElement.rect.left,
            top: hoverElement.rect.top,
            width: hoverElement.rect.width,
            height: hoverElement.rect.height,
            pointerEvents: 'none',
            zIndex: 9998,
          }}
        />
      )}
      {/* Simple measurement line */}
      {selectedElement && hoverElement && (
        <svg
          className="measurement-line"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          <line
            x1={selectedElement.center.x}
            y1={selectedElement.center.y}
            x2={hoverElement.center.x}
            y2={hoverElement.center.y}
            stroke="#ff4444"
            strokeWidth="1"
            strokeDasharray="5,5"
          />
        </svg>
      )}
    </>
  );
}

export default MeasurementTool;
