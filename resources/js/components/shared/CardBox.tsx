interface CardBoxProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
    headerAction?: React.ReactNode;
    subtitle?: string;
}

export default function CardBox({ children, className = '', title, subtitle, headerAction }: CardBoxProps) {
    return (
        <div className={`card no-inset no-ring shadow-none border border-ld rounded-lg w-full bg-card ${className}`}>
            {(title || headerAction) && (
                <div className="flex items-center justify-between px-6 py-4 border-b border-ld">
                    <div>
                        {title && <p className="card-title">{title}</p>}
                        {subtitle && <p className="text-muted-foreground text-xs mt-0.5">{subtitle}</p>}
                    </div>
                    {headerAction && <div>{headerAction}</div>}
                </div>
            )}
            {children}
        </div>
    );
}
