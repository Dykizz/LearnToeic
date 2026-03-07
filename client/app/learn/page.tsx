"use client";

import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Flame,
  RefreshCw,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  useTodayOverview,
  useUpdateDailyGoal,
} from "@/services/learn-vocabularies";
import { DashboardSkeleton } from "./_components/DashboardSkeleton";
import { StatCard } from "./_components/StatCard";
import { MySets } from "./_components/MySets";
import { useState } from "react";
import DialogSettingGoal from "./_components/DialogSettingGoal";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function LearnDashboardPage() {
  const { data: overview, isLoading, isError } = useTodayOverview();
  const { mutate: updateDailyGoal, isPending: isUpdating } =
    useUpdateDailyGoal();

  const [openGoalDialog, setOpenGoalDialog] = useState(false);
  const [newGoal, setNewGoal] = useState(0);

  const handleIncreaseGoal = () => {
    updateDailyGoal(newGoal, {
      onSuccess: () => {
        setOpenGoalDialog(false);
      },
    });
  };

  const router = useRouter();

  if (isLoading) return <DashboardSkeleton />;

  if (isError || !overview) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Không thể tải dữ liệu. Vui lòng thử lại.
        </p>
      </div>
    );
  }

  const {
    dueCount,
    learningCount,
    reviewingCount,
    masteredCount,
    currentStreak,
    learnedTodayCount,
    dailyGoal,
  } = overview;

  const goalProgress = Math.min(
    100,
    Math.round((learnedTodayCount / dailyGoal) * 100),
  );

  return (
    <main className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <DialogSettingGoal
        dailyGoal={dailyGoal}
        handleIncreaseGoal={handleIncreaseGoal}
        onOpenChange={setOpenGoalDialog}
        open={openGoalDialog}
        learnedTodayCount={learnedTodayCount}
        newGoal={newGoal}
        isLoading={isUpdating}
        onSetNewGoal={setNewGoal}
      />
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Học từ vựng</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Theo dõi tiến độ và bắt đầu ôn tập hôm nay
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-500" />
              Chuỗi ngày học
            </CardDescription>
            <CardTitle className="flex items-end gap-2 text-4xl">
              {currentStreak}
              <span className="mb-1 text-base font-normal text-muted-foreground">
                ngày liên tiếp
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentStreak === 0 ? (
              <p className="text-xs text-muted-foreground">
                Hãy học hôm nay để bắt đầu chuỗi 🔥
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Tiếp tục duy trì chuỗi ngày học của bạn!
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex justify-between items-center">
              <div className="flex items-center gap-x-3">
                <Target className="h-4 w-4 text-primary" />
                Mục tiêu hôm nay
              </div>
              <Button
                variant="ghost"
                className="cursor-pointer"
                onClick={() => setOpenGoalDialog(true)}
              >
                <Settings className="size-4" />
              </Button>
            </CardDescription>
            <CardTitle className="text-4xl">
              {learnedTodayCount >= dailyGoal ? (
                <span className="text-success text-2xl">Hoàn thành! 🎉</span>
              ) : (
                <span>
                  {learnedTodayCount}
                  <span className="ml-1 text-base font-normal text-muted-foreground">
                    / {dailyGoal} từ
                  </span>
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            <Progress value={goalProgress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Đã học {learnedTodayCount} từ mới hôm nay · mục tiêu {dailyGoal}{" "}
              từ
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Sparkles}
          label="Đang học"
          value={learningCount}
          colorClass="bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400"
        />
        <StatCard
          icon={RefreshCw}
          label="Cần ôn"
          value={reviewingCount}
          colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
        />
        <StatCard
          icon={CheckCircle2}
          label="Đã thuộc"
          value={masteredCount}
          colorClass="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400"
        />
        <StatCard
          icon={BookOpen}
          label="Từ mới học hôm nay"
          value={learnedTodayCount}
          colorClass="bg-pink-100 text-pink-600 dark:bg-pink-900/40 dark:text-pink-400"
        />
      </div>

      <Separator className="mb-8" />

      <div className="mb-8 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Bắt đầu
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="transition-colors hover:bg-accent">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Ôn tập hôm nay</CardTitle>
                {dueCount > 0 && (
                  <Badge variant="destructive" className="rounded-full px-2.5">
                    {dueCount}
                  </Badge>
                )}
              </div>
              <CardDescription>
                Ôn các từ đã đến hạn theo lịch spaced-repetition
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                asChild
                className="w-full"
                variant={dueCount > 0 ? "default" : "outline"}
              >
                <Link href="/learn/review">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  {dueCount > 0
                    ? `Ôn ${dueCount} từ ngay`
                    : "Không có từ cần ôn"}
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="transition-colors hover:bg-accent">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Học từ mới</CardTitle>
                {learningCount > 0 && (
                  <Badge variant="secondary" className="rounded-full px-2.5">
                    {learningCount}
                  </Badge>
                )}
              </div>
              <CardDescription>
                Tiếp tục học các từ đang trong giai đoạn LEARNING
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full cursor-pointer"
                onClick={() => {
                  if (learnedTodayCount >= dailyGoal) {
                    toast.info(
                      "Bạn đã đạt mục tiêu hôm nay! Hãy tăng mục tiêu để tiếp tục học nhé.",
                    );
                    return;
                  }
                  router.push("/learn/new");
                }}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Học từ mới
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator className="mb-8" />

      <div className="mb-8 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Bộ từ của tôi
        </h2>
        <MySets showCreateBtn />
      </div>
    </main>
  );
}
