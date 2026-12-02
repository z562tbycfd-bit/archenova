"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   INDEPENDENT PUBLICATION DISTRIBUTION
========================================================== */

type Props = {
  title: string;
  url: string;
};

export default function PublicationShare({
  title,
  url,
}: Props) {

  const [message, setMessage] =
    useState("");

  const timerRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyPublication = async () => {
    try {
      await navigator.clipboard.writeText(url);

      setMessage("Link copied.");

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        setMessage("");
      }, 2400);

    } catch {
      setMessage(
        "Unable to copy. Please copy the page URL.",
      );
    }
  };

  const xShareUrl =
    "https://twitter.com/intent/tweet" +
    `?text=${encodeURIComponent(title)}` +
    `&url=${encodeURIComponent(url)}`;

  return (
    <div className="an-publication__share">

      <button
        type="button"
        onClick={copyPublication}
      >
        Copy Link
      </button>

      <a
        href={xShareUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Share on X ↗
      </a>

      <span
        className="an-publication__share-status"
        role="status"
      >
        {message}
      </span>

    </div>
  );
}