"use client";
import { Badge, Button, Card, Flex, Text } from "@radix-ui/themes";
import { File as FileIcon, LoaderCircle, RefreshCw, Upload } from "lucide-react";
import { type DragEvent, type ReactNode, useRef, useState } from "react";
import { ResourceLink } from "../../molecules/ResourceLink/ResourceLink.js";
export type FilePanelItem = Readonly<{
  key: string;
  label: string;
  href: string | null;
  badge?: { color: "blue" | "red"; label: string };
}>;
export function FilePanel({
  files,
  labels,
  loading,
  uploading,
  error,
  onRefresh,
  onUpload,
}: Readonly<{
  files: readonly FilePanelItem[];
  labels: {
    loading: string;
    choose: string;
    dropHint: string;
    dropLabel: string;
    dropNow: string;
    empty: string;
    refresh: string;
    title: string;
    uploading: string;
  };
  loading: boolean;
  uploading: boolean;
  error: string | null;
  onRefresh: () => void;
  onUpload: (files: FileList | readonly File[]) => Promise<void>;
}>): ReactNode {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const onDrop = (event: DragEvent<HTMLElement>): void => {
    event.preventDefault();
    setDragActive(false);
    if (!uploading) void onUpload(event.dataTransfer.files);
  };

  return (
    <Card
      aria-label={labels.dropLabel}
      role="region"
      variant={dragActive ? "classic" : "surface"}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setDragActive(false);
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }}
      onDrop={onDrop}
    >
      <Flex direction="column" gap="3">
        <Flex align="center" justify="between" gap="2">
          <Text weight="bold">{labels.title}</Text>
          <Button
            aria-label={labels.refresh}
            disabled={loading}
            size="1"
            type="button"
            variant="ghost"
            onClick={onRefresh}
          >
            <RefreshCw size={14} />
            {labels.refresh}
          </Button>
        </Flex>
        <Flex align="center" gap="3" justify="between" wrap="wrap">
          <Flex align="center" gap="2">
            {uploading ? <LoaderCircle size={18} /> : <Upload size={18} />}
            <Flex direction="column" gap="1">
              <Text size="2" weight="medium">
                {uploading ? labels.uploading : dragActive ? labels.dropNow : labels.dropHint}
              </Text>
            </Flex>
          </Flex>
          <Button
            disabled={uploading}
            size="1"
            type="button"
            variant="soft"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} />
            {labels.choose}
          </Button>
          <input
            hidden
            multiple
            ref={fileInputRef}
            type="file"
            onChange={(event) => {
              const selectedFiles = event.currentTarget.files;
              if (selectedFiles !== null) {
                void onUpload(Array.from(selectedFiles));
                event.currentTarget.value = "";
              }
            }}
          />
        </Flex>
        {loading && files.length === 0 && <Text color="gray">{labels.loading}</Text>}
        {!loading && files.length === 0 && error === null && (
          <Text color="gray" size="2">
            {labels.empty}
          </Text>
        )}
        <Flex direction="column" gap="2">
          {files.map((file) => {
            const fileUrl = file.href;
            return (
              <Flex align="center" gap="2" justify="between" key={file.key}>
                <Flex align="center" gap="2">
                  <FileIcon size={15} />
                  {fileUrl === null ? (
                    <Text size="2">{file.label}</Text>
                  ) : (
                    <ResourceLink href={fileUrl} label={file.label} />
                  )}
                </Flex>
                {file.badge && <Badge color={file.badge.color}>{file.badge.label}</Badge>}
              </Flex>
            );
          })}
        </Flex>
        {error !== null && (
          <Text color="red" size="1">
            {error}
          </Text>
        )}
      </Flex>
    </Card>
  );
}
