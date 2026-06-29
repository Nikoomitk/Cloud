import React, { forwardRef } from 'react';
import '../../styles/customInput.css';

interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    customSize?: 'small' | 'medium' | 'large';
}

export const CustomInput = forwardRef<HTMLInputElement, CustomInputProps>(
    ({ customSize = 'large', className, ...props }, ref) => {
        return (
            <input
                ref={ref}
                className={className ? className : `default ${customSize}`}
                {...props}
            />
        );
    }
);

CustomInput.displayName = 'CustomInput';
