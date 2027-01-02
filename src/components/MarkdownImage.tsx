import ImageWithSkeleton from "./ImageWithSkeleton";

interface Props {
  src?: string;
  alt?: string;
  title?: string;
  width?: number | string;
  height?: number | string;
}

export default function MarkdownImage({
  src,
  alt,
  title,
  width,
  height,
}: Props) {
  return (
    <ImageWithSkeleton
      src={src}
      alt={alt}
      title={title}
      width={width}
      height={height}
      skeletonVariant="rectangular"
      containerSx={{
        display: "block",
        width: "100%",
        minHeight: 180,
        my: 3,
        borderRadius: 1,
      }}
      imageStyle={{
        position: "relative",
        inset: "auto",
        display: "block",
        width: "100%",
        maxWidth: "100%",
        height: "auto",
      }}
    />
  );
}
