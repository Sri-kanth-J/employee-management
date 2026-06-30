import React from 'react';

export function ModulePage({ title, description, items = [] }) {
    return (
        <main className="portal-main">
            <section className="card">
                <p className="eyebrow">Extra module</p>
                <h2>{title}</h2>
                <p className="about-text">{description}</p>

                <div className="module-grid" style={{ marginTop: '1rem' }}>
                    {items.map((item) => (
                        <div className="module-card" key={item}>
                            <strong>{item}</strong>
                            <span>Simple UI placeholder for the next phase.</span>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}