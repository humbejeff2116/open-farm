"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";

interface Props {
    text: string;
    label?: string;
}

export function CopyButton({ text, label = "Copy" }: Props) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <Button
        size="sm"
        variant="secondary"
        onClick={handleCopy}
        className="flex items-center gap-1"
        >
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {copied ? "Copied!" : label}
        </Button>
    );
}
