import { useCallback, useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import selfie from "../../assets/illustrations/bears-selfie-love.webp";
import { wedding } from "../../data/wedding";
import {
  finishEasterEgg,
  preloadAudio,
  startEasterEgg,
  stopAudio,
  stopEasterEgg,
} from "../../lib/easterEggs";
import { requestSecretSelfie } from "../../lib/secretEasterEgg";
import Button from "../Shared/Button";
import Section from "../Shared/Section";

const publicPhotos = Array.from({ length: 9 }, (_, index) =>
  `${import.meta.env.BASE_URL}wedding-gallery/${String(index + 1).padStart(2, "0")}.jpg`,
);

const PHOTOS_EASTER_EGG_ID = "photos";
const SHUTTER_AUDIO_URL = `${import.meta.env.BASE_URL}audio/shutter.mp3`;

export default function Photos() {
  const timers = useRef<number[]>([]);
  const shutterAudio = useRef<HTMLAudioElement | undefined>(undefined);
  const [isTitlePressed, setIsTitlePressed] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [showThumbnail, setShowThumbnail] = useState(false);

  const resetPhotosSecret = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];

    if (shutterAudio.current) {
      shutterAudio.current.onended = null;
      stopAudio(shutterAudio.current);
    }

    setIsTitlePressed(false);
    setShowFlash(false);
    setShowThumbnail(false);
  };

  useEffect(() => {
    shutterAudio.current = preloadAudio(SHUTTER_AUDIO_URL);

    return () => {
      stopEasterEgg(PHOTOS_EASTER_EGG_ID);

      if (shutterAudio.current) {
        shutterAudio.current.onended = null;
        stopAudio(shutterAudio.current);
      }
    };
  }, []);

  const handleTitleTap = () => {
    startEasterEgg(PHOTOS_EASTER_EGG_ID, () => {
      resetPhotosSecret();

      const audio = shutterAudio.current ?? preloadAudio(SHUTTER_AUDIO_URL);

      shutterAudio.current = audio;
      audio.currentTime = 0;
      audio.onended = () => {
        setShowFlash(false);
        setShowThumbnail(false);
        finishEasterEgg(PHOTOS_EASTER_EGG_ID);
        requestSecretSelfie();
      };

      void audio
        .play()
        .then(() => {
          setIsTitlePressed(true);
          setShowFlash(true);
          setShowThumbnail(true);
        })
        .catch(() => {
          stopAudio(audio);
          finishEasterEgg(PHOTOS_EASTER_EGG_ID);
        });

      return resetPhotosSecret;
    });
  };

  const closePhotosSecret = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];

    if (shutterAudio.current) {
      shutterAudio.current.onended = null;
      stopAudio(shutterAudio.current);
    }

    setIsTitlePressed(false);
    setShowFlash(false);
    setShowThumbnail(false);
    finishEasterEgg(PHOTOS_EASTER_EGG_ID);
  }, []);

  useEffect(() => {
    if (!showThumbnail) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePhotosSecret();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showThumbnail, closePhotosSecret]);

  useEffect(() => {
    if (!isTitlePressed) {
      return;
    }

    const timer = window.setTimeout(() => setIsTitlePressed(false), 200);

    return () => window.clearTimeout(timer);
  }, [isTitlePressed]);

  useEffect(() => {
    if (!showFlash) {
      return;
    }

    const timer = window.setTimeout(() => setShowFlash(false), 150);

    return () => window.clearTimeout(timer);
  }, [showFlash]);

  return (
    <Section id="gallery">
      <style>
        {`
          @keyframes camera-thumbnail {
            0% {
              opacity: 0;
              transform: translate3d(0, 10px, 0) scale(0.72);
            }
            32% {
              opacity: 1;
              transform: translate3d(0, 0, 0) scale(1);
            }
            100% {
              opacity: 0;
              transform: translate3d(18px, -30px, 0) scale(0.86);
            }
          }

          @keyframes photo-secret-flash {
            0% {
              opacity: 0;
            }
            30% {
              opacity: 0.82;
            }
            100% {
              opacity: 0;
            }
          }

          .animate-camera-thumbnail {
            animation: camera-thumbnail 320ms ease-out 1;
          }

          .animate-photo-secret-flash {
            animation: photo-secret-flash 150ms ease-out 1;
          }
        `}
      </style>
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center pb-20 pt-16 text-center">
        <article className="w-full max-w-xl rounded-3xl border border-stone-200 bg-white/70 p-6 text-center shadow-[0_18px_50px_rgba(0,0,0,0.06)] backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-700">
            <Camera className="text-stone-700" size={26} strokeWidth={1.75} />
          </div>

          <h2
            className={`mt-5 inline-block font-serif text-5xl font-medium leading-none tracking-tight text-black transition-transform duration-200 ease-out ${
              isTitlePressed ? "scale-[0.98]" : "scale-100"
            }`}
            onClick={handleTitleTap}
          >
            Photos
          </h2>

          <p lang="en" className="mt-5 text-base leading-7 text-stone-600">
            Know my husband Karol’s surname? Then you can see the full gallery. 🙂
            Enter his surname with a capital first letter and the rest lowercase.
          </p>
          <p lang="pl" className="mt-3 text-base leading-7 text-stone-600">
            Wiesz, jak mój mąż Karol ma na nazwisko? To możesz zobaczyć pełną galerię. 🙂
            Wpisz jego nazwisko, zaczynając wielką literą. Pozostałe litery wpisz małe.
          </p>

          <div className="mx-auto mt-6 max-w-sm">
            <Button
              href={wedding.photos.galleryUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Full gallery on Pixieset
            </Button>
          </div>
        </article>

        <div className="mt-12 w-full" aria-labelledby="public-gallery-heading">
          <h3 id="public-gallery-heading" className="font-serif text-3xl font-medium text-stone-900">
            Public gallery <span lang="pl">· Galeria publiczna</span>
          </h3>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {publicPhotos.map((url, index) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open wedding photo ${index + 1} in a new tab`}
                  className="group block aspect-square overflow-hidden rounded-2xl bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-700"
                >
                  <img
                    src={url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {showFlash && (
        <div className="animate-photo-secret-flash pointer-events-none fixed inset-0 z-50 bg-white" />
      )}
      {showThumbnail && (
        <button
          type="button"
          className="fixed inset-0 z-[49] cursor-default bg-transparent"
          aria-label="Close photos Easter egg"
          onClick={closePhotosSecret}
        />
      )}
      {showThumbnail && (
        <div className="animate-camera-thumbnail pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-50 h-16 w-16 overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_12px_30px_rgba(0,0,0,0.18)]">
          <img
            src={selfie}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
      )}
    </Section>
  );
}
