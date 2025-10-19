import React from 'react'
interface Props extends React.InputHTMLAttributes<HTMLInputElement> { label: string }
export default function Input({ label, ...props }: Props) {
  return (<div><label>{label}</label><input {...props} /></div>)
}
