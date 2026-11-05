interface ChipProps {
    label:string;
    onClick: (label: string) => void;
}

export const Chip = ({label, onClick}:ChipProps) => {
    return (
        <div className="flex flex-row items-center text-center text-text bg-text-lighter">
            <span>{label}</span>
            <button onClick={() => onClick(label)}>
                ×
            </button>
        </div>
    )
}