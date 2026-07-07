'use client';
import { useState } from 'react';

interface AccordionProps {
    title: string;
    description: string;
}

export function Accordion({ title, description }: AccordionProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div style={{ borderBottom: '1px solid #f1f5f9', width: '100%' }}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                    padding: '0.75rem 0',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: '#334155',
                    textAlign: 'left'
                }}
            >
                {title}
                <span style={{
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                    fontSize: '1.2rem',
                    color: '#1d4ed8'
                }}>
                    ▼
                </span>
            </button>
            <div style={{
                maxHeight: isOpen ? '200px' : '0',
                overflow: 'hidden',
                transition: 'max-height 0.3s ease-in-out',
                color: '#475569',
                fontSize: '0.85rem',
                lineHeight: '1.5'
            }}>
                <div style={{ paddingBottom: '0.75rem' }}>{description}</div>
            </div>
        </div>
    );
}
