import { useState, useEffect, useRef, useCallback } from "react";
import SEO from "../Components/SEO.jsx";
import VideoPlayer from "../Components/VideoPlayer.jsx";

const asset = (path) => new URL(`../assets/${path}`, import.meta.url).href;

// The Gallery page uses these bundled ministry photos and videos as its content.
const getBundledGalleryImages = () => [
    { _id: "local-1", title: "Worship Session", image: asset("royal12.jpeg"), category: "Worship" },
    { _id: "local-2", title: "Evangelism Outreach", image: asset("royal11.jpeg"), category: "Outreach" },
    { _id: "local-3", title: "Alagbede Village Service ", image: asset("royal10.jpeg"), category: "Events" },
    { _id: "local-4", title: "Alasise Village Evangelism ", image: asset("royal8.jpeg"), category: "Community" },
    { _id: "local-5", title: "Irolu Town Crusade Ijebu Remo", image: asset("royal7.jpeg"), category: "Outreach" },
    { _id: "local-6", title: "Evangelism Outreach", image: asset("royal5.jpeg"), category: "Outreach" },
    { _id: "local-7", title: "Asaaba Rep.Of Bennin Village Group", image: asset("royal4.jpeg"), category: "Community" },
    { _id: "local-8", title: "Jago Village Evangelism ", image: asset("royal3.jpeg"), category: "Outreach" },
    { _id: "local-9", title: "Another Group Service Jago ", image: asset("royal2.jpeg"), category: "Events" },
    { _id: "local-10", title: "Agoua Service Rep.Bennin  ", image: asset("rolay1.jpeg"), category: "Outreach" },
    { _id: "local-11", title: "Ogere Town Seminar ijebu ", image: asset("oba.jpeg"), category: "Community" },
    { _id: "local-12", title: "To Gubi Town Togo", image: asset("new1.jpeg"), category: "Events" },
    { _id: "local-13", title: "New Outreach", image: asset("new2.jpeg"), category: "Outreach" },
    { _id: "local-14", title: "Going to Interior Villages Benin.Rep", image: asset("new3.jpeg"), category: "Events" },
    { _id: "local-15", title: "Preaching At Kaboli Church Togo", image: asset("new4.jpeg"), category: "Testimonies" },
    { _id: "local-16", title: "Worshipping Center Save Town Rep. Of Benin", image: asset("new5.jpeg"), category: "Worship" },
    { _id: "local-17", title: "Royal Higherlife Evangelical Team ", image: asset("new6.jpeg"), category: "Prayer" },
    { _id: "local-18", title: "Royal Higherlife Mission School", image: asset("school 5.jpeg"), category: "School" },
    { _id: "local-19", title: " ", image: asset("school 4.jpeg"), category: "School" },
    { _id: "local-20", title: "Agodi Correctional service Oyo state Nigeria", image: asset("royal1.jpeg"), category: "Correctional Home" },
    { _id: "local-21", title: "Agoue Benin.Rep", image: asset("royal3 (1).jpeg"), category: "Correctional Home" },
    // Ministry videos - actual video files, portrait orientation
    { _id: "video-1", title: "Ministry Video", videoUrl: asset("video.mp4"), mediaType: "video", mimeType: "video/mp4", category: "Video" },
    { _id: "video-2", title: "Ministry Video", videoUrl: asset("video1.mp4"), mediaType: "video", mimeType: "video/mp4", category: "Video" },
    { _id: "video-3", title: "Ministry Video", videoUrl: asset("video2.mp4"), mediaType: "video", mimeType: "video/mp4", category: "Video" },
    { _id: "video-4", title: "Ministry Video", videoUrl: asset("video3.mp4"), mediaType: "video", mimeType: "video/mp4", category: "Video" },
    { _id: "video-5", title: "Ministry Video", videoUrl: asset("sent.mp4"), mediaType: "video", mimeType: "video/mp4", category: "Video" },
]

export default function Gallery() {
    const [images] = useState(getBundledGalleryImages);
    const [activeCategory, setActiveCategory] = useState("all");
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);
    const categories = [...new Set(images.map((image) => image.category).filter(Boolean))];
    const previousActiveElement = useRef(null);
    const zoomState = useRef({ scale: 1, x: 0, y: 0, pointers: new Map(), lastTap: 0, drag: null });
    const [zoom, setZoom] = useState({ scale: 1, x: 0, y: 0 });
    const resetZoom = () => {
        zoomState.current = { ...zoomState.current, scale: 1, x: 0, y: 0, drag: null, pinch: null, pointers: new Map() };
        setZoom({ scale: 1, x: 0, y: 0 });
    };

    // Filter images by category - single declaration
    const filteredImages = activeCategory === "all"
        ? images
        : images.filter(img => img.category === activeCategory);

    // Lightbox navigation
    const openLightbox = useCallback((index) => {
        previousActiveElement.current = document.activeElement;
        resetZoom();
        setLightboxIndex(index);
        setLightboxOpen(true);
    }, []);

    const closeLightbox = useCallback(() => {
        setLightboxOpen(false);
        if (previousActiveElement.current) {
            previousActiveElement.current.focus();
        }
    }, []);

    const navigateLightboxDirection = useCallback((direction) => {
        resetZoom();
        setLightboxIndex(prev => {
            const newIndex = prev + direction;
            if (newIndex < 0) return filteredImages.length - 1;
            if (newIndex >= filteredImages.length) return 0;
            return newIndex;
        });
    }, [filteredImages.length]);

    const updateZoom = useCallback((scale, x, y) => {
        const next = { scale: Math.max(1, Math.min(4, scale)), x, y };
        if (next.scale === 1) { next.x = 0; next.y = 0; }
        else {
            const image = document.querySelector(".lightbox-content img");
            const maxX = (image?.clientWidth || window.innerWidth) * (next.scale - 1) / 2;
            const maxY = (image?.clientHeight || window.innerHeight) * (next.scale - 1) / 2;
            next.x = Math.max(-maxX, Math.min(maxX, next.x));
            next.y = Math.max(-maxY, Math.min(maxY, next.y));
        }
        zoomState.current = { ...zoomState.current, ...next };
        setZoom(next);
    }, []);

    const handleWheel = useCallback((event) => {
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        const pointerX = event.clientX - (rect.left + rect.width / 2);
        const pointerY = event.clientY - (rect.top + rect.height / 2);
        const current = zoomState.current;
        const scale = Math.max(1, Math.min(4, current.scale * (event.deltaY < 0 ? 1.2 : 1 / 1.2)));
        const factor = scale / current.scale;
        updateZoom(scale, pointerX - (pointerX - current.x) * factor, pointerY - (pointerY - current.y) * factor);
    }, [updateZoom]);

    const handlePointerDown = useCallback((event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const pointers = zoomState.current.pointers;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size === 1 && zoomState.current.scale > 1) {
            zoomState.current.drag = { x: event.clientX, y: event.clientY, originX: zoomState.current.x, originY: zoomState.current.y };
        }
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            zoomState.current.pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale: zoomState.current.scale };
        }
    }, []);

    const handlePointerMove = useCallback((event) => {
        const state = zoomState.current;
        if (!state.pointers.has(event.pointerId)) return;
        state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (state.pointers.size > 1 && state.pinch) {
            const [a, b] = [...state.pointers.values()];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            updateZoom(state.pinch.scale * (distance / state.pinch.distance), state.x, state.y);
        } else if (state.drag && state.scale > 1) {
            updateZoom(state.scale, state.drag.originX + event.clientX - state.drag.x, state.drag.originY + event.clientY - state.drag.y);
        }
    }, [updateZoom]);

    const handlePointerUp = useCallback((event) => {
        const state = zoomState.current;
        const wasTap = state.pointers.size === 1 && !state.drag;
        state.pointers.delete(event.pointerId);
        state.drag = null;
        if (state.pointers.size < 2) state.pinch = null;
        if (wasTap) {
            const now = Date.now();
            if (now - state.lastTap < 320) updateZoom(state.scale > 1 ? 1 : 2, 0, 0);
            state.lastTap = now;
        }
    }, [updateZoom]);

    const handleKeyDown = useCallback((e) => {
        if (!lightboxOpen) return;
        if (e.key === "ArrowLeft") navigateLightboxDirection(-1);
        if (e.key === "ArrowRight") navigateLightboxDirection(1);
        if (e.key === "Escape") closeLightbox();
    }, [lightboxOpen, closeLightbox, navigateLightboxDirection]);

    // Focus management and keyboard handling
    useEffect(() => {
        if (lightboxOpen) {
            previousActiveElement.current = document.activeElement;
            document.addEventListener("keydown", handleKeyDown);
            const previousOverflow = document.body.style.overflow;
            document.body.dataset.lightboxPreviousOverflow = previousOverflow;
            document.body.style.overflow = "hidden";
            // Focus the close button initially
            setTimeout(() => {
                const closeBtn = document.querySelector('.lightbox-close');
                closeBtn?.focus();
            }, 100);
        }
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = document.body.dataset.lightboxPreviousOverflow || "";
            delete document.body.dataset.lightboxPreviousOverflow;
        };
    }, [lightboxOpen, handleKeyDown]);

    // Restore focus when lightbox closes
    useEffect(() => {
        if (!lightboxOpen && previousActiveElement.current) {
            previousActiveElement.current.focus();
        }
    }, [lightboxOpen]);

    // Get the full-size image URL (backend returns 'image' field)
    const getFullImageUrl = (image) => {
        return image.image || image.imageUrl || asset("royal3.jpeg");
    };

    // Get thumbnail URL (same as full image for now, but could be different)
    const getThumbnailUrl = (image) => {
        return image.image || image.imageUrl || asset("royal3.jpeg");
    };

    return (
        <section className="gallery-section" id="gallery">
            <SEO title="Photo Gallery" description="View photographs of worship, evangelism outreach and community activities involving Royal HigherLife Christian Ministries." url="/gallery" />
            <div className="container">
                <div className="page-header">
                    <h1 className="section-title">Photo Gallery</h1>
                    <p className="section-subtitle">
                        Moments of worship, outreach, and community from Royal Higher Life Ministries.
                    </p>
                </div>

                {/* Category Filters */}
                <div
                    className="gallery-filters"
                    role="tablist"
                >
                    <button
                        role="tab"
                        aria-selected={activeCategory === "all"}
                        onClick={() => setActiveCategory("all")}
                        className={`filter-btn ${activeCategory === "all" ? "active" : ""}`}
                    >
                        All Photos
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            role="tab"
                            aria-selected={activeCategory === cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`filter-btn ${activeCategory === cat ? "active" : ""}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Image Grid */}
                <div
                    className="gallery-grid grid grid-cols-2 gap-[10px]! px-3! min-[641px]:gap-4! min-[769px]:px-4! min-[901px]:grid-cols-3 min-[901px]:gap-6!"
                    role="list"
                >
                    {filteredImages.length === 0 ? (
                        <div className="no-images">
                            <div className="no-images-icon">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3>No Photos Available Yet</h3>
                            <p>There are currently no photos in this category. Check back soon for beautiful moments, memories and highlights from our ministry.</p>
                        </div>
                    ) : (
                        filteredImages.map((image, index) => {
        const isVideo = image.mediaType === "video" && image.videoUrl;
        return (
            <article 
                key={image._id || index} 
                className="gallery-item min-w-0! rounded-[14px]! p-[10px]! min-[641px]:rounded-[18px]! min-[641px]:p-0!"
                role="listitem"
                tabIndex={0}
                onClick={() => { if (!isVideo) openLightbox(index); }}
                onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!isVideo) openLightbox(index);
                    }
                }}
            >
                {isVideo ? (
                    <div className="gallery-image-wrapper gallery-video-wrapper video-wrapper max-h-[320px] flex items-center justify-center">
                        <VideoPlayer
                            className="max-h-full max-w-full object-contain"
                            onClick={(e) => e.stopPropagation()}
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const wrapper = e.currentTarget.parentElement;
                                const fallback = document.createElement('div');
                                fallback.className = 'video-error';
                                fallback.innerHTML = '<p style="color: var(--text-muted); font-size: 0.9rem; text-align: center; padding: 1rem;">Video unavailable</p>';
                                if (wrapper) wrapper.appendChild(fallback);
                            }}
                        >
                            <source src={image.videoUrl} type={image.mimeType || "video/mp4"} />
                            Your browser does not support the video tag.
                        </VideoPlayer>
                    </div>
                ) : (
                    <div className="gallery-image-wrapper aspect-square! min-[641px]:aspect-[4/3]!">
                        <img
                            className="h-full! w-full! object-cover!"
                            src={getThumbnailUrl(image)} 
                            alt={image.title}
                            loading="lazy"
                            onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src = asset("royal3.jpeg");
                            }}
                        />
                    </div>
                )}
                <div className="gallery-info min-w-0! p-0! min-[641px]:px-[1.2rem]! min-[641px]:py-4!">
                    <h4 className="gallery-title text-[14px]! min-[641px]:text-base!">{image.title}</h4>
                    {image.category && (
                        <span className="gallery-category px-[6px]! py-[2px]! text-[10px]! min-[641px]:px-[0.6rem]! min-[641px]:py-[0.2rem]! min-[641px]:text-[0.7rem]!">{image.category}</span>
                    )}
                </div>
            </article>
        );
    })
                    )}
                </div>
            </div>

            {/* Full-screen Lightbox Modal */}
            {lightboxOpen && filteredImages.length > 0 && (
                <div
                    className="lightbox-overlay"
                    onClick={(e) => { if (e.target === e.currentTarget) closeLightbox(); }}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Image gallery"
                >
                    <button
                        className="lightbox-close"
                        onClick={closeLightbox}
                        aria-label="Close lightbox"
                    >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <button
                        className="lightbox-nav lightbox-prev"
                        onClick={(e) => { e.stopPropagation(); navigateLightboxDirection(-1); }}
                        aria-label="Previous image"
                    >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <button
                        className="lightbox-nav lightbox-next"
                        onClick={(e) => { e.stopPropagation(); navigateLightboxDirection(1); }}
                        aria-label="Next image"
                    >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    <div className="lightbox-content">
                        <img
                            src={getFullImageUrl(filteredImages[lightboxIndex])}
                            alt={filteredImages[lightboxIndex].title}
                            draggable="false"
                            onWheel={handleWheel}
                            onDoubleClick={() => updateZoom(zoom.scale > 1 ? 1 : 2, 0, 0)}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                            style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`, cursor: zoom.scale > 1 ? "grab" : "zoom-in" }}
                            onLoad={() => {
                                // Image loaded successfully
                            }}
                            onError={(e) => {
                                // Handle broken image
                                e.target.src = asset("royal3.jpeg");
                            }}
                        />
                        <div className="lightbox-info">
                            <h3>{filteredImages[lightboxIndex].title}</h3>
                            {filteredImages[lightboxIndex].category && (
                                <span className="lightbox-category">{filteredImages[lightboxIndex].category}</span>
                            )}
                            <p className="lightbox-counter">
                                {lightboxIndex + 1} of {filteredImages.length}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
