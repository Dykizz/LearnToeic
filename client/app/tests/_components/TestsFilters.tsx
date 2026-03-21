import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TestSkill } from "@/types/test";
import { Search } from "lucide-react";

interface TestsFiltersProps {
  search: string;
  skill: TestSkill | "ALL";
  onSearchChange: (value: string) => void;
  onSkillChange: (value: TestSkill | "ALL") => void;
}

export function TestsFilters({
  search,
  skill,
  onSearchChange,
  onSkillChange,
}: TestsFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Tìm kiếm bài test..."
          className="pl-9"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <Select
        value={skill}
        onValueChange={(value) => onSkillChange(value as TestSkill | "ALL")}
      >
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="Kỹ năng" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tất cả kỹ năng</SelectItem>
          <SelectItem value={TestSkill.LR}>Listening & Reading</SelectItem>
          <SelectItem value={TestSkill.SW}>Speaking & Writing</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
