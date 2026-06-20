import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        function toggleVisibility() {
            if (window.scrollY > 300) {
                setVisible(true)
            } else {
                setVisible(false)
            }
        }

        window.addEventListener("scroll", toggleVisibility);
        return () => window.removeEventListener("scroll", toggleVisibility);
    }, [])

    function ScroolToTop() {
        window.scrollTo({
            top: 0,
            behavior: "instant"
        })
    }

    if (!visible) return null;
    
    return (
        <button className="fixed bottom-6 right-6 md:hidden bg-slate-200 border-green-600 border-2 text-black backdrop-blur-md p-2 rounded-full shadow-xl transition" aria-label="Kembali ke atas" onClick={ScroolToTop}>
            <ArrowUp size={20} />
        </button>
    )
}