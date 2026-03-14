"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import HtmlEditor from "@/components/common/HtmlEditor";

const SAMPLE_HTML = `<p>37. Người đàn ông nói rằng anh ấy sẽ kiểm tra điều gì?<br />
<strong>(A) Một số camera trực tuyến</strong><br />
(B) Danh sách nguyên liệu<br />
(C) Một địa chỉ<br />
(D) Một số bản đồ</p>
<p><strong>Lời dịch:</strong><br />
M-Cn: Cảm ơn lời khuyên. <strong>(37) Tôi cũng sẽ kiểm tra camera giao thông trên trang web của cơ quan quản lý đường cao tốc.</strong></p>`;

export default function TestPage() {
  // Controlled mode state
  const [controlledHtml, setControlledHtml] = useState(SAMPLE_HTML);
  const [savedHtml, setSavedHtml] = useState<string | null>(null);
  const [saveCount, setSaveCount] = useState(0);

  const handleSave = () => {
    setSavedHtml(controlledHtml);
    setSaveCount((c) => c + 1);
  };

  const handleReset = () => {
    setControlledHtml(SAMPLE_HTML);
    setSavedHtml(null);
    setSaveCount(0);
  };

  return (
    <div className="min-h-screen bg-muted/30 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Page header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            HtmlEditor — Test Page
          </h1>
          <p className="text-sm text-muted-foreground">
            Kiểm tra component ở 2 chế độ:{" "}
            <code className="text-xs bg-muted px-1 py-0.5 rounded">
              uncontrolled
            </code>{" "}
            và{" "}
            <code className="text-xs bg-muted px-1 py-0.5 rounded">
              controlled
            </code>
            .
          </p>
        </div>

        <Tabs defaultValue="uncontrolled">
          <TabsList>
            <TabsTrigger value="uncontrolled">Uncontrolled</TabsTrigger>
            <TabsTrigger value="controlled">Controlled</TabsTrigger>
          </TabsList>

          {/* ── Uncontrolled tab ── */}
          <TabsContent value="uncontrolled" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Uncontrolled mode</CardTitle>
                <CardDescription>
                  Truyền <code className="text-xs">defaultValue</code> +{" "}
                  <code className="text-xs">onChange</code>. State nằm bên trong
                  component, cha chỉ nhận callback.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <HtmlEditor
                  defaultValue={SAMPLE_HTML}
                  onChange={(html) => {
                    // cha nhận html mỗi khi thay đổi, không cần lưu vào state
                    console.log(
                      "[uncontrolled] onChange:",
                      html.slice(0, 60) + "...",
                    );
                  }}
                  placeholder="Nhập nội dung giải thích..."
                  className="my-0 rounded-none border-0 border-t shadow-none"
                />
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground px-1">
              💡 Mở DevTools Console để xem log <code>onChange</code> mỗi khi
              gõ.
            </p>
          </TabsContent>

          {/* ── Controlled tab ── */}
          <TabsContent value="controlled" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Controlled mode</CardTitle>
                <CardDescription>
                  Truyền <code className="text-xs">value</code> +{" "}
                  <code className="text-xs">onChange</code>. State do component
                  cha quản lý — phù hợp dùng trong form.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <HtmlEditor
                  value={controlledHtml}
                  onChange={setControlledHtml}
                  placeholder="Nhập nội dung giải thích..."
                  className="my-0 rounded-none border-0 border-t shadow-none"
                />
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Button onClick={handleSave}>Lưu nội dung</Button>
              <Button variant="outline" onClick={handleReset}>
                Reset
              </Button>
              {saveCount > 0 && (
                <Badge variant="secondary">Đã lưu {saveCount} lần</Badge>
              )}
            </div>

            {/* Preview saved output */}
            {savedHtml !== null && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Preview — nội dung đã lưu
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Rendered HTML */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      Render
                    </p>
                    <div
                      className="text-sm leading-7 p-4 rounded-md border bg-white
                        [&_strong]:font-semibold [&_p]:mb-2 [&_a]:text-blue-600 [&_a]:underline
                        [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                      dangerouslySetInnerHTML={{ __html: savedHtml }}
                    />
                  </div>

                  {/* Raw HTML */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
                      Raw HTML{" "}
                      <Badge variant="outline" className="text-[10px] ml-1">
                        {savedHtml.length} ký tự
                      </Badge>
                    </p>
                    <pre className="text-[11px] leading-5 font-mono p-4 rounded-md border bg-slate-50 overflow-x-auto whitespace-pre-wrap break-all">
                      {savedHtml}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
