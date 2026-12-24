import type * as Types from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type * from "@/lib/commerce";
export interface AdminCatalogAPI {
  findAll(
    filter: Types.ListFilter,
    pageable: PageRequest,
  ): Promise<Pageable<Types.ProductView>>;
  find(id: string): Promise<Types.ProductView>;
  save(request: Types.ProductInput): Promise<string>;
  archive(id: string): Promise<void>;
  categories(): Promise<Types.CategoryView[]>;
  saveCategory(request: Types.CategoryInput): Promise<string>;
  /** 다음에 열 때 알려 달라고 신청한 휴대폰 번호. */
  waitingPhones(productId: string): Promise<string[]>;
}
