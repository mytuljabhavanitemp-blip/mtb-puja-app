import React from 'react';

export function MaintenanceScreen() {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            background: 'linear-gradient(to bottom, #f8fafc, #e2e8f0)',
            color: '#0f172a',
            textAlign: 'center',
            padding: '2rem',
            fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
            <div style={{
                background: 'rgba(255, 255, 255, 0.8)',
                padding: '3rem',
                borderRadius: '1rem',
                border: '1px solid #cbd5e1',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                backdropFilter: 'blur(10px)',
                maxWidth: '600px',
                width: '100%'
            }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🙏</div>
                <h1 style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 700, 
                    marginBottom: '1rem',
                    background: 'linear-gradient(to right, #ea580c, #e11d48)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    We'll be back soon!
                </h1>
                <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#475569', marginBottom: '2rem' }}>
                    The myTuljabhavani portal is currently under scheduled maintenance to enhance our services.
                    Please check back in a little while.
                </p>
                
                <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: '#64748b', fontSize: '0.95rem' }}>For urgent queries, please contact:</p>
                    <p style={{ margin: 0, fontWeight: 600, color: '#0f172a', fontSize: '1.2rem' }}>
                        📞 Pujari: +91-8329161615
                    </p>
                </div>
            </div>
        </div>
    );
}
