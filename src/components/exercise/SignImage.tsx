interface SignImageProps {
  src: string;
  alt?: string;
  speed?: string;
}

export function SignImage({ src, alt = 'Sign', speed = '1x' }: SignImageProps) {
  return (
    <div className="relative bg-gray-100 rounded-2xl overflow-hidden">
      <img
        src={src}
        alt={alt}
        className="w-full aspect-[4/3] object-cover"
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Sign';
        }}
      />
      <span className="absolute bottom-3 right-3 bg-white/90 px-2 py-1 rounded-lg text-sm font-semibold text-primary">
        {speed}
      </span>
    </div>
  );
}
