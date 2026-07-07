import { useState } from 'react';
import { Mail, Phone } from 'lucide-react';
import { Button } from './ui/Button';
import { TermsContent } from './TermsModal';

export function Footer() {
    const [isTermsOpen, setIsTermsOpen] = useState(false);

    return (
        <footer style={{
            background: '#f59e0b',
            color: 'white',
            padding: '1rem',
            marginTop: 'auto',
            borderTop: '1px solid rgba(0,0,0,0.1)'
        }}>
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                fontSize: '0.8rem'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src="/logo.jpg" alt="Logo" style={{ width: '20px', height: '20px', objectFit: 'contain', borderRadius: '50%' }} />
                    <span style={{ fontWeight: 'bold' }}>myTuljabhavani</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                        <Mail size={14} />
                        <span>support@mytuljabhavani.com</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                        <Phone size={14} />
                        <span>8329161615</span>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', opacity: 0.9 }}>
                    <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
                    <button 
                        onClick={() => setIsTermsOpen(true)}
                        style={{ 
                            background: 'none', 
                            border: 'none', 
                            color: 'inherit', 
                            textDecoration: 'underline', 
                            cursor: 'pointer',
                            padding: 0,
                            font: 'inherit'
                        }}
                    >
                        Terms & Conditions
                    </button>
                </div>
            </div>

            {/* Terms and Conditions Popup */}
            {isTermsOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    padding: '1rem'
                }}>
                    <div style={{
                        background: 'white',
                        color: 'black',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        maxWidth: '800px',
                        width: '100%',
                        maxHeight: '80vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>Terms and Conditions</h2>
                            <button 
                                onClick={() => setIsTermsOpen(false)}
                                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#666' }}
                            >
                                &times;
                            </button>
                        </div>
                        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '0.5rem', fontSize: '0.9rem', lineHeight: '1.5', color: '#333' }}>
                            <TermsContent />
                        </div>
                        <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                            <Button onClick={() => setIsTermsOpen(false)} size="sm">Close</Button>
                        </div>
                    </div>
                </div>
            )}
        </footer>
    );
}

