import { useRouter } from "expo-router";
import Screen from "../src/components/Screen";
import { Button, Empty } from "../src/components/ui";

export default function NotFound() {
  const router = useRouter();
  return <Screen title="Không tìm thấy trang"><Empty icon="travel_explore" title="Không tìm thấy trang" desc="Đường dẫn có thể không tồn tại. Hãy quay về trang chủ." action={<Button title="Về trang chủ" onPress={() => router.replace("/")} />} /></Screen>;
};
