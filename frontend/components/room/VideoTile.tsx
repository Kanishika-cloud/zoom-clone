"use client";
import { useEffect, useRef } from "react";
import { MicOff } from "lucide-react";
import { colorFor, initials } from "@/lib/format";

interface Props {
  name: string;
  isMe: boolean;
  isHost: boolean;
  muted: boolean;
  videoOn: boolean;
  stream: MediaStream | null;
}

export default function VideoTile({ name, isMe, isHost, muted, videoOn, stream }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const showVideo = isMe && videoOn && !!stream;

  useEffect(() => {
    if (ref.current) ref.current.srcObject = showVideo ? stream : null;
  }, [stream, showVideo]);

  return (
    <div className="relative flex min-h-0 items-center justify-center overflow-hidden rounded-lg bg-room-panel">
      {showVideo ? (
        // muted so you don't hear your own mic; mirrored like Zoom's self view
        <video ref={ref} autoPlay playsInline muted className="h-full w-full -scale-x-100 object-cover" />
      ) : (
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white sm:h-28 sm:w-28 sm:text-4xl"
          style={{ background: colorFor(name) }}
        >
          {initials(name)}
        </div>
      )}
      <div className="absolute bottom-2 left-2 flex max-w-[85%] items-center gap-1.5 rounded bg-black/60 px-2 py-1 text-[13px] text-white">
        {muted && <MicOff size={13} className="shrink-0 text-red-400" />}
        <span className="truncate">{name}{isMe ? " (Me)" : ""}{isHost ? " · Host" : ""}</span>
      </div>
    </div>
  );
}
