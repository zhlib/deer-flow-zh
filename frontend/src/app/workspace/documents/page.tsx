"use client";

import { useEffect, useState } from "react";

import {
  WorkspaceBody,
  WorkspaceContainer,
  WorkspaceHeader,
} from "@/components/workspace/workspace-container";
import { getKBAPIBaseURL } from "@/core/config";
import { useI18n } from "@/core/i18n/hooks";

interface KnowledgeBase {
  id: string;
  user_id: string;
  name: string;
  description: string;
  summary: string | null;
  created_at: string;
  document_count: number;
}

interface KbListResponse {
  knowledge_bases: KnowledgeBase[];
  total: number;
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

export default function DocumentsPage() {
  const { t } = useI18n();
  const [data, setData] = useState<KbListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = `${t.pages.documents} - ${t.pages.appName}`;
  }, [t.pages.documents, t.pages.appName]);

  useEffect(() => {
    const url = `${getKBAPIBaseURL()}/api/v1/kb/?user_id=admin`;
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(res.statusText);
        return res.json();
      })
      .then((json: KbListResponse) => {
        setData(json);
        setError(null);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : String(err));
        setData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <WorkspaceContainer>
        <WorkspaceHeader />
        <WorkspaceBody>
          <div className="flex size-full items-center justify-center p-8 text-muted-foreground">
            {t.common.loading}
          </div>
        </WorkspaceBody>
      </WorkspaceContainer>
    );
  }

  if (error) {
    return (
      <WorkspaceContainer>
        <WorkspaceHeader />
        <WorkspaceBody>
          <div className="flex size-full items-center justify-center p-8 text-destructive">
            {error}
          </div>
        </WorkspaceBody>
      </WorkspaceContainer>
    );
  }

  const list = data?.knowledge_bases ?? [];

  return (
    <WorkspaceContainer>
      <WorkspaceHeader />
      <WorkspaceBody>
        <div className="flex size-full flex-col p-6">
          <div className="mx-auto w-full max-w-4xl overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">名称</th>
                  <th className="px-4 py-3 text-left font-medium">描述</th>
                  <th className="px-4 py-3 text-left font-medium">文档数</th>
                  <th className="px-4 py-3 text-left font-medium">创建时间</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      暂无知识库
                    </td>
                  </tr>
                ) : (
                  list.map((kb) => (
                    <tr key={kb.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium">{kb.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {kb.description || "—"}
                      </td>
                      <td className="px-4 py-3">{kb.document_count}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(kb.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </WorkspaceBody>
    </WorkspaceContainer>
  );
}
