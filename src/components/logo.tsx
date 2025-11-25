import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Image 
        src="https://i.ibb.co/DPJt5wq1/Dark-Blue-And-White-Minimalist-Modern-Technology-Logo-1.png" 
        alt="COVI Logo" 
        width={128} 
        height={128}
        className="h-full w-full object-contain rounded-full" 
        unoptimized
      />
    </div>
  );
}
