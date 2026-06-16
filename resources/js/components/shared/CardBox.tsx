interface CardBoxProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
    headerAction?: React.ReactNode;
    subtitle?: string;
}

export default function CardBox({ children, className = '', title, subtitle, headerAction }: CardBoxProps) {
    return (
        <div className={`card no-inset no-ring border-ld bg-card w-full rounded-lg border shadow-none ${className}`}>
            {(title || headerAction) && (
                <div className="border-ld flex items-center justify-between border-b px-6 py-4">
                    <div>
                        {title && <p className="card-title">{title}</p>}
                        {subtitle && <p className="text-muted-foreground mt-0.5 text-xs">{subtitle}</p>}
                    </div>
                    {headerAction && <div>{headerAction}</div>}
                </div>
            )}
            {children}
        </div>
    );
}
