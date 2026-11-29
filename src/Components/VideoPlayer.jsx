import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

export default function VideoPlayer({
    className = "",
    poster,
    preload = "metadata",
    autoPlay = false,
    muted = false,
    loop = false,
    onClick,
    onError,
    children,
}) {
    const wrapperRef = useRef(null);
    const videoRef = useRef(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const syncFullscreen = useCallback(() => {
        const wrapper = wrapperRef.current;
        const video = videoRef.current;
        setIsFullscreen(Boolean(
            wrapper && (document.fullscreenElement === wrapper || document.webkitFullscreenElement === wrapper)
            || video?.webkitDisplayingFullscreen
        ));
    }, []);

    useEffect(() => {
        document.addEventListener("fullscreenchange", syncFullscreen);
        document.addEventListener("webkitfullscreenchange", syncFullscreen);
        const video = videoRef.current;
        video?.addEventListener("webkitbeginfullscreen", syncFullscreen);
        video?.addEventListener("webkitendfullscreen", syncFullscreen);
        return () => {
            document.removeEventListener("fullscreenchange", syncFullscreen);
            document.removeEventListener("webkitfullscreenchange", syncFullscreen);
            video?.removeEventListener("webkitbeginfullscreen", syncFullscreen);
            video?.removeEventListener("webkitendfullscreen", syncFullscreen);
        };
    }, [syncFullscreen]);

    const toggleFullscreen = async (event) => {
        event.stopPropagation();
        const wrapper = wrapperRef.current;
        const video = videoRef.current;
        if (!wrapper || !video) return;

        const isActive = document.fullscreenElement === wrapper
            || document.webkitFullscreenElement === wrapper
            || video.webkitDisplayingFullscreen;
        try {
            if (isActive) {
                if (document.exitFullscreen) await document.exitFullscreen();
                else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
                else if (video.webkitExitFullscreen) video.webkitExitFullscreen();
            } else if (wrapper.requestFullscreen) {
                await wrapper.requestFullscreen();
            } else if (wrapper.webkitRequestFullscreen) {
                wrapper.webkitRequestFullscreen();
            } else if (video.webkitEnterFullscreen) {
                video.webkitEnterFullscreen();
            }
        } catch {
            if (video.webkitEnterFullscreen && !video.webkitDisplayingFullscreen) video.webkitEnterFullscreen();
        }
    };

    return (
        <div className="video-player-shell" ref={wrapperRef}>
            <video
                ref={videoRef}
                className={className}
                controls
                playsInline
                preload={preload}
                poster={poster}
                autoPlay={autoPlay}
                muted={muted}
                loop={loop}
                onClick={onClick}
                onError={onError}
            >
                {children}
            </video>
            <button
                type="button"
                className="video-fullscreen-button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
                aria-pressed={isFullscreen}
                title={isFullscreen ? "Exit full screen" : "Enter full screen"}
            >
                {isFullscreen ? <Minimize2 size={19} aria-hidden="true" /> : <Maximize2 size={19} aria-hidden="true" />}
            </button>
        </div>
    );
}
