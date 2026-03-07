import { AlertTriangle, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface DialogSettingGoalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  learnedTodayCount: number;
  dailyGoal: number;
  onSetNewGoal: (newGoal: number) => void;
  handleIncreaseGoal: () => void;
  newGoal: number;
  isLoading?: boolean;
}
export default function DialogSettingGoal({
  open,
  onOpenChange,
  learnedTodayCount,
  dailyGoal,
  onSetNewGoal,
  newGoal,
  isLoading,
  handleIncreaseGoal,
}: DialogSettingGoalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Đã đạt mục tiêu hôm nay
          </DialogTitle>
          <DialogDescription>
            Bạn đã học
            <strong>
              {learnedTodayCount}/{dailyGoal}
            </strong>
            từ hôm nay. Tăng mục tiêu để tiếp tục học thêm.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label htmlFor="new-goal">Mục tiêu mới (từ/ngày)</Label>
          <Input
            id="new-goal"
            type="number"
            min={1}
            max={500}
            value={newGoal}
            onChange={(e) => onSetNewGoal(Number(e.target.value))}
          />
          {newGoal > dailyGoal && (
            <p className="text-xs text-muted-foreground">
              Bạn sẽ học thêm <strong>{newGoal - learnedTodayCount}</strong> từ
              hôm nay.
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Hủy
          </Button>
          <Button onClick={handleIncreaseGoal} disabled={isLoading}>
            <Target className="mr-1.5 h-4 w-4" />
            Đặt mục tiêu mới
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
