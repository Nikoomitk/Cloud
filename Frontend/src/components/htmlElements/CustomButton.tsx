import React, { forwardRef } from 'react';
import '../../styles/CustomButton.css';

interface CustomButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    customSize?: 'small' | 'medium' | 'large';
    text?: string;
}

export const CustomButton = forwardRef<HTMLButtonElement, CustomButtonProps>(
    ({ customSize = 'medium', text, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={`custom-button ${customSize}`} // className ? className : `default ${customSize}`
                {...props}
            >
                <p className="content">{text}</p>{' '}
            </button>
        );
    }
);

CustomButton.displayName = 'CustomButton';
