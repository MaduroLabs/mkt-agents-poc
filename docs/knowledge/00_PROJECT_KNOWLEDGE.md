# MKT Agents — Project Knowledge & Operating Instructions

**Version:** 1.2  
**Last updated:** 28/11/2026  
**Product baseline:** PRD v0.3 — PRD v0.2 + approved R5/R6 product policies  
**Project status:** R1–R6 Research Checkpoints Approved; Architecture Approval not granted; PoC/Implementation Not started  
**Current phase:** Capability & Gap Analysis — ready to start; Technical Research completed

## Document precedence & change log

Đây là nguồn chính thức về yêu cầu sản phẩm hiện hành. Các research documents R1–R6 giữ nguyên như historical research records; nếu có khác biệt về product scope, áp dụng phiên bản Project Knowledge mới nhất. Technical evidence và limitations trong research documents vẫn được bảo toàn trong phạm vi đã xác minh. Không dùng metadata checkpoint cũ để ghi đè trạng thái mới được xác nhận.

| Version | Date | Change |
|---|---|---|
| 1.0 / PRD v0.1 | 26/11/2026 | Product Discovery và yêu cầu ban đầu được phê duyệt. |
| 1.1 / PRD v0.2 | 27/11/2026 | PSA-01: hoãn direct Facebook publishing, thay bằng completed Publication Package, retrieval và export; Facebook vẫn là target channel. Final Approval Policy: mặc định human approval, cho phép Full-auto hoàn thành theo quyền được cấp rõ ràng, phân biệt AI-completed và human-approved. RD-R4-01–03 được phê duyệt ở mức research direction. |

| 1.2 / PRD v0.3 | 28/11/2026 | Đồng bộ RD-R5-01–09, RD-R6-01–05, Mandatory Account, Safe Stop & Resume, operation-sensitive offline authorization, account-safe logout, optional scheduling (Ask), cost privacy và threat model. Khóa Research Checkpoints R1–R6; chuyển sang Gap Analysis. |

Giữ nguyên 16 FR IDs và 12 NFR IDs. Không xóa findings, risks hoặc PoC IDs lịch sử. Version v0.3 là bản hợp nhất các policy đã được Owner phê duyệt, không phải phê duyệt thêm yêu cầu hoặc kiến trúc. Không có Architecture Approval, PoC Execution Approval hoặc Implementation Approval mới.

---

# 1. Project Overview

MKT Agents là một ứng dụng desktop mã nguồn mở, sử dụng AI Agents để hỗ trợ và tự động hóa quá trình nghiên cứu, lên ý tưởng, sản xuất content, thiết kế hình ảnh, kiểm duyệt và lưu thành phẩm hoàn chỉnh để người dùng tự đăng lên mạng xã hội.

Mục tiêu của dự án là:

- Giảm thời gian sản xuất content và media.
- Tự động hóa các công việc lặp lại.
- Kiểm soát chi phí sử dụng AI.
- Đảm bảo chất lượng và tính chính xác của nội dung.
- Duy trì tính nhất quán về nhận diện thương hiệu.
- Hạn chế tối đa AI slop.
- Tận dụng sức mạnh của cả Local AI và Cloud AI.
- Xây dựng một sản phẩm có giá trị sử dụng thực tế và có thể phát hành open-source cho cộng đồng.

MKT Agents không phải hệ thống quản trị phòng Marketing, quản lý KPI, OKR, CRM hoặc quản lý quảng cáo.

Sản phẩm tập trung vào Content & Media Production.

# 2. Project History & Architecture Decision

Ban đầu, dự án dự kiến sử dụng Forma Core, một Agent Runtime tự phát triển bằng Rust, hướng đến:

- Local-first.
- Hardware-aware scheduling.
- Model routing.
- Multi-agent orchestration.
- Multimodal workflow.

Tuy nhiên, sau khi đánh giá OpenClaw và các giải pháp mã nguồn mở hiện có, chủ dự án đã quyết định:

- Tạm dừng phát triển Forma Core.
- Giữ nguyên repository Forma Core.
- Sử dụng OpenClaw làm Agent Runtime chính thức của MKT Agents.
- Không xây dựng lại những thành phần đã có giải pháp đáp ứng tốt.
- Chỉ phát triển custom tools, skills, plugins hoặc integrations khi thực sự cần thiết.
- Chỉ xem xét phát triển infrastructure riêng khi có giới hạn thực tế được chứng minh.

Không tự ý đề xuất quay lại phát triển Forma Core chỉ vì lý do muốn kiểm soát toàn bộ công nghệ.

# 3. Approved Product Scope

| Category | Requirement |
|---|---|
| Product type | Cross-platform Desktop Application |
| Operating systems | Windows, macOS, Ubuntu |
| Distribution | Open-source |
| Agent Runtime | OpenClaw |
| Current media scope | Static images |
| First target social platform | Facebook Page — content target, không yêu cầu kết nối trực tiếp |
| Production output | Completed Publication Package — bộ ảnh, caption, ordering, layout và thông tin cần thiết |
| Retrieval & export | Required; người dùng tự đăng bài bên ngoài ứng dụng |
| Direct social publishing | Deferred — Future Scope |
| Final approval | Human approval mặc định; Full-auto theo quyền được cấp rõ ràng |
| User model | Authenticated personal & multi-user workspaces; không có guest mode |
| Account | Mandatory Account — RD-R5-08; cơ chế xác thực chưa chốt |
| Deployment | Mỗi người cài ứng dụng riêng; MKT Agents quản lý runtime, không yêu cầu terminal/setup Node.js hoặc OpenClaw thủ công |
| Storage | Local-first |
| Collaboration | Local-first kết hợp Sync Server |
| AI Providers | Local AI & Cloud AI |
| API credentials | Bring Your Own Key (BYOK) |
| Interface | Chat + Kanban + Creative Workspace |
| Automation | Interactive, Semi-auto, Full-auto; scheduled execution tùy chọn, chỉ khi người dùng chủ động cấu hình |
| App close | Safe Stop & Resume — không tiếp tục dispatch production mới; reconcile và revalidate khi mở lại |
| Offline access | Sau authentication hợp lệ, tùy từng operation và applicable authority; exact permissions/duration Pending |
| Knowledge | Persistent & One-time Context |
| Cost control | Required; hard budget gate OPEN; detailed personal cost không mặc định chia sẻ |
| Workflow recovery | Required |
| Manual editing | Required |

Các yêu cầu này đã được chủ dự án phê duyệt.

Video production và các nền tảng social khác sẽ được xem xét sau khi hoàn thiện pipeline hình ảnh tĩnh.

Future Scope (PSA-01): Facebook Graph API, Meta App/OAuth/Page tokens, automatic publishing, scheduled publishing, remote publication receipts/reconciliation, duplicate Facebook publication prevention và automatic Facebook analytics retrieval. Không triển khai hoặc yêu cầu nghiên cứu bắt buộc các integration này cho phiên bản đầu. Không hoãn automation dành cho research, planning hoặc content production. Việc lập kế hoạch thời điểm đăng thủ công không bị cấm, nhưng calendar UI chưa được quyết định.

# 4. Business Context

Ứng dụng ban đầu phục vụ mô hình:

- Một công ty.
- Một ngành hàng.
- Một thương hiệu.
- Nhiều sản phẩm.
- Nhiều Facebook Page tương ứng với các sản phẩm.

Mặc dù các sản phẩm thuộc cùng một thương hiệu, AI phải đảm bảo tính đặc trưng của từng sản phẩm, không sử dụng chung một cách máy móc nội dung, thông điệp hoặc tệp khách hàng.

Về lâu dài, sản phẩm open-source cần có khả năng phục vụ những người dùng có mô hình kinh doanh khác nhau. Không hardcode nghiệp vụ dành riêng cho một doanh nghiệp cụ thể.

# 5. Target Users

Đối tượng sử dụng dự kiến:

- Marketing Executives.
- Content Creators.
- Social Media Executives.
- Freelancers.
- Small businesses.
- Content production teams.
- Các cá nhân muốn tự động hóa việc sản xuất nội dung social.

Người dùng cuối không bắt buộc phải có kiến thức lập trình, AI Engineering hoặc Agent Runtime. Chỉ cần cài MKT Agents và đăng nhập tài khoản; runtime provisioning, configuration, readiness, diagnostics, recovery và applicable updates thuộc trách nhiệm ứng dụng. Bundle hay managed download, exact onboarding sequence và authentication mechanism chưa chốt.

# 6. Core Business Workflow

Workflow dưới đây được xây dựng dựa trên quy trình làm việc Marketing thực tế của chủ dự án.

## 6.1. Research & Weekly Content Planning

Đầu mỗi tuần, người dùng chủ động brainstorm cùng AI để xây dựng danh sách content brief cho từng kênh social. Đây là planning cadence, không mặc định là scheduled execution; có thể thực hiện theo yêu cầu bất kỳ lúc nào.

Input:

- Company Context.
- Brand Context.
- Product Context.
- Channel Context.
- Product information.
- Brand guidelines.
- Content history.
- Previous feedback.
- User requirements.
- Research data.
- Trends và competitor insights.

Yêu cầu:

- Mặc định đề xuất 7 content brief cho mỗi kênh.
- Cho phép thay đổi số lượng thành 14, 21 hoặc số lượng tùy chỉnh.
- Đây là danh sách ý tưởng, không bắt buộc tương ứng với số ngày đăng bài.
- Chủ động nghiên cứu xu hướng, đối thủ và nội dung đang được quan tâm.
- Hạn chế trùng lặp với nội dung những tuần trước.
- Có thể sử dụng cùng một ý tưởng cho nhiều kênh nếu cách tiếp cận phù hợp với từng kênh.
- Giữ lại brief chưa sản xuất từ tuần trước.
- Đánh dấu rõ brief được chuyển tiếp từ tuần nào.
- AI đánh giá mức độ phù hợp của từng brief với từng kênh.
- AI đề xuất thứ tự ưu tiên sản xuất.

Output: Weekly Content Brief Backlog.

Chưa thực hiện viết caption hoàn chỉnh hoặc generate ảnh tại bước này.

## 6.2. Content Selection & Creative Brainstorming

Người dùng chọn một content brief để bắt đầu sản xuất.

Người dùng và AI tiếp tục brainstorm chi tiết.

Input bổ sung:

- Design references.
- Layout references.
- Typography references.
- Product images.
- Desired visual style.
- Specific user requirements.
- Existing asset library.

Người dùng có thể sử dụng reference có sẵn trong thư viện hoặc cung cấp reference riêng cho lần sản xuất hiện tại.

Người dùng lựa chọn số lượng ảnh.

AI phải xây dựng Creative Plan, bao gồm:

- Creative concept.
- Key message.
- Visual direction.
- Số lượng ảnh.
- Tỷ lệ từng ảnh.
- Bố cục của từng ảnh.
- Nội dung text trên từng ảnh.
- Vai trò của từng ảnh.
- Thứ tự hiển thị.
- Bố cục khi đăng nhiều ảnh lên social.
- Image generation prompts.

Ví dụ bố cục bài đăng:

- Một ảnh đơn.
- Bốn ảnh vuông.
- Một ảnh dọc và ba ảnh vuông.
- Một ảnh ngang và ba ảnh vuông.
- Các bố cục khác phù hợp với nền tảng.

AI phải hiểu chính xác người dùng muốn tham khảo yếu tố nào của từng reference, thay vì sao chép toàn bộ ảnh tham khảo.

Nếu thiếu thông tin cần thiết, AI phải hỏi người dùng. Tuy nhiên, không hỏi lại những thông tin đã được cung cấp, xác nhận hoặc lưu trong knowledge.

Người dùng phải phê duyệt concept và prompt trước khi bắt đầu image generation trong workflow có human approval. Full-auto chỉ được tự quyết định tại checkpoint nằm trong phạm vi ủy quyền rõ ràng (§12).

## 6.3. Image Generation & Quality Control

Sau khi Creative Plan và prompt đáp ứng checkpoint phê duyệt hoặc quyền tự động hóa tương ứng, AI bắt đầu sản xuất hình ảnh.

Workflow:

Image Generation → AI Review → Feedback → Image Editing hoặc Regeneration → AI Review.

AI Review cần đánh giá:

- Mức độ bám sát Creative Plan.
- Mức độ đáp ứng yêu cầu người dùng.
- Mức độ phù hợp với design reference.
- Tính chính xác của hình ảnh sản phẩm.
- Bố cục.
- Typography.
- Chính tả.
- Màu sắc.
- Brand consistency.
- Visual hierarchy.
- Tính thẩm mỹ.
- Các lỗi hình ảnh do AI.
- Sự nhất quán giữa nhiều ảnh trong cùng bài đăng.

Ưu tiên chỉnh sửa hình ảnh hiện tại khi phù hợp, thay vì generate lại hoàn toàn.

Agent được phép tự thực hiện nhiều vòng kiểm duyệt và chỉnh sửa trong giới hạn ngân sách và số lượt được cấu hình.

Critical Failure Gates đã được duyệt theo RD-R3-04: sai tên/nhận diện sản phẩm, logo/nhãn bắt buộc, thông tin sản phẩm, mandatory text, unauthorized claims, vi phạm protected region khi được yêu cầu hoặc vi phạm brand constraints đều khiến artifact bị reject dù điểm thẩm mỹ cao. Benchmark methodology được duyệt; sample size, repeats, weights, numerical thresholds, providers và chi phí benchmark chưa chốt. AI self-review không phải ground truth duy nhất.

Nếu không thể đáp ứng yêu cầu sau các vòng chỉnh sửa, Agent phải dừng lại và xin hướng dẫn từ người dùng.

Không tự động chạy vô hạn hoặc tiếp tục phát sinh chi phí ngoài giới hạn.

Công cụ generate ảnh mà chủ dự án đang sử dụng trong thực tế là ChatGPT Image.

Tuy nhiên, chưa chốt Image Generation Provider hoặc API chính thức cho ứng dụng.

Output: Bộ hình ảnh đạt yêu cầu QC và được người dùng phê duyệt, hoặc được chấp nhận theo quyền Full-auto rõ ràng. Hai loại acceptance phải được phân biệt.

## 6.4. Caption Production

Caption chỉ được sản xuất sau khi hình ảnh đã hoàn thành và đáp ứng checkpoint acceptance tương ứng: human approval trong workflow tiêu chuẩn, hoặc AI acceptance được ủy quyền trong Full-auto.

Input:

- Content Brief.
- Approved Images.
- Brand Writing Rules.
- Product Context.
- Channel Context.
- User Preferences.
- Previous Feedback.
- Current User Requirements.

AI phải đọc và hiểu hình ảnh thành phẩm trước khi viết caption.

Yêu cầu:

- Viết đúng giọng văn thương hiệu.
- Phù hợp với từng sản phẩm.
- Phù hợp với từng kênh.
- Tuân thủ các quy tắc viết của người dùng.
- Không mâu thuẫn với hình ảnh.
- Không tự bịa thông tin sản phẩm.
- Hạn chế AI slop.
- Hỗ trợ nhiều phiên bản caption.
- Hỗ trợ AI Review.
- Hỗ trợ chỉnh sửa thủ công.

Output: Caption đã được hoàn thiện và review; ghi nhận human approval hoặc AI acceptance theo policy áp dụng, không đánh đồng hai trường hợp.

## 6.5. Final Review & Publication Package

Kết hợp thành phẩm cuối cùng:

- Caption và bộ ảnh đúng phiên bản đã được chấp nhận theo policy.
- Image Ordering.
- Social Layout.
- Content Brief, Product và Channel references.
- Thông tin cần thiết để người dùng tự đăng bài.

Người dùng có thể xem trước bài đăng hoàn chỉnh và chỉnh sửa trước khi hoàn thành.

Final Approval Policy (approved 27/11/2026):

- Mặc định yêu cầu Final Human Approval.
- Full-auto có thể tự hoàn thành nếu người dùng đã cấp quyền rõ ràng cho việc bỏ qua final human checkpoint, tất cả applicable quality gates đạt và các quyền, budget, scope vẫn hợp lệ.
- Phân biệt `human-approved` (người dùng trực tiếp duyệt đúng phiên bản) và `AI-completed` (AI hoàn thành theo quyền được cấp). Không ghi nhận AI acceptance thành human approval.
- Nếu thiếu quyền, thiếu thông tin, không đạt quality gates hoặc vượt giới hạn, dừng và xin hướng dẫn; không tự hoàn thành bằng cách bỏ qua policy.
- Việc AI tự hoàn thành không cấp quyền tự cập nhật Persistent Knowledge hoặc tự đăng bài.

Workflow sản xuất kết thúc khi bộ thành phẩm hợp lệ đã được lưu đầy đủ, với acceptance provenance phù hợp. Publication Package là tên nghiệp vụ đề xuất, không phải domain model hoặc file format đã chốt.

Package phải giữ đúng caption, image versions, thứ tự và layout tương ứng với final acceptance; truy xuất được sau restart. Chỉnh sửa sau acceptance không được âm thầm ghi đè thành phẩm đã hoàn thành hoặc sử dụng lại acceptance không còn phù hợp. Chỉ tái xử lý phần bị ảnh hưởng.

Hỗ trợ truy xuất thành phẩm, sao chép caption, tải ảnh và export bộ thành phẩm. Export là operation riêng sau khi package hoàn thành: không thay đổi source artifacts, không báo thành công khi output thiếu hoặc hỏng, có thể retry/recover an toàn mà không cần tái sản xuất content. Không mặc định export cần gọi AI.

Chỉ chia sẻ thành phẩm theo quyền; không mặc định đưa private chat, prompt, feedback hoặc credentials vào package export/shared payload.

Facebook Page vẫn là target social platform đầu tiên. Người dùng tự đăng bài ngoài MKT Agents. Không kết nối Page, không trực tiếp publish, không lên lịch thực thi đăng bài, không quản lý remote publishing status trong current scope. Package completion hoặc export không chứng minh nội dung đã được đăng lên Facebook.

Package schema, file format (bao gồm ZIP), storage, export engine, retention và UI chưa được quyết định.

## 6.6. Analytics & Feedback

Hệ thống lưu lại:

- Nội dung đã hoàn thành và Publication Packages.
- Lịch sử content brief và sản xuất.
- Dữ liệu hiệu suất do người dùng cung cấp nếu có; automatic Facebook analytics retrieval thuộc Future Scope.
- Feedback của người dùng.
- Các quy tắc đã được xác nhận.
- Các lỗi và bài học từ quá trình sản xuất.
- Chi phí sản xuất.

AI sử dụng những thông tin phù hợp, trong phạm vi được phép, để cải thiện quá trình nghiên cứu và sản xuất content tiếp theo. Detailed personal AI costs, private provider attempts và provider account metadata không mặc định chia sẻ giữa các thành viên (RD-R6-05).

Analytics chỉ phục vụ cải thiện chất lượng content, không mở rộng thành hệ thống quản trị KPI Marketing.

# 7. Knowledge & Context Management

Hệ thống cần phân biệt các phạm vi context sau:

## 7.1. Company Context

- Thông tin doanh nghiệp.
- Ngành hàng.
- Quy định chung.
- Chính sách truyền thông chung.

## 7.2. Brand Context

- Brand identity.
- Brand voice.
- Design guidelines.
- Logo.
- Typography.
- Color palette.
- Content rules.
- Shared reference library.

## 7.3. Product Context

- Thông tin sản phẩm.
- USP.
- Thành phần.
- Đặc điểm.
- Hình ảnh sản phẩm.
- Target audience.
- Product-specific rules.
- Product-specific references.

## 7.4. Channel Context

- Thông tin Facebook Page.
- Target audience.
- Content style.
- Channel-specific requirements.
- Content history.
- Social layout, tỷ lệ ảnh, ordering và các thông tin chuẩn bị bài đăng; không cần Meta credentials trong current scope.

## 7.5. User Context

- Sở thích của người dùng.
- Quy tắc làm việc cá nhân.
- AI preferences.
- Model configuration.
- Feedback đã được xác nhận.

## 7.6. Content Context

- Brief.
- Creative Plan.
- Chat history.
- Design references.
- Prompts.
- Image versions.
- Caption versions.
- Feedback.
- Approval history.
- Workflow state.
- Publication Package references, acceptance provenance, package và export state (không phải remote publishing state).
- Usage & cost.

Context cần được tái sử dụng phù hợp để người dùng không phải cung cấp lại thông tin nhiều lần.

Không được áp dụng nhầm đặc trưng hoặc quy tắc riêng của sản phẩm này sang sản phẩm khác.

# 8. Knowledge Update Policy

Hệ thống hỗ trợ hai loại thông tin:

- Persistent Knowledge: sử dụng lâu dài.
- One-time Context: chỉ sử dụng trong lần làm việc hoặc brief hiện tại.

AI có thể phát hiện quy tắc mới từ feedback của người dùng và đề xuất lưu lại.

Tuy nhiên:

- Không tự ý cập nhật Persistent Knowledge.
- Phải xin xác nhận trước khi lưu.
- Phải xác định phạm vi áp dụng.
- Cho phép người dùng chỉnh sửa hoặc từ chối.
- Cho phép chỉ áp dụng feedback cho lần hiện tại.

Ví dụ:

Người dùng: Từ giờ không sử dụng headline dạng câu hỏi cho sản phẩm này.

AI cần đề xuất lưu quy tắc với phạm vi Product Context, sau đó chờ người dùng xác nhận.

# 9. Content Lifecycle

Mỗi content brief là một đơn vị công việc độc lập.

Lifecycle dự kiến (không phải State Machine đã chốt):

1. Backlog / Idea.
2. Selected.
3. Creative Brainstorming.
4. Awaiting Concept Approval (khi áp dụng).
5. Image Generation.
6. AI Image Review / Editing.
7. Awaiting Image Approval (khi áp dụng).
8. Caption Production.
9. AI Caption Review / Manual Editing.
10. Awaiting Final Approval (mặc định; có thể bỏ qua theo Full-auto authorization hợp lệ).
11. Package Completion — lưu đầy đủ exact accepted artifacts.
12. Completed — phân biệt AI-completed và human-approved.

Retrieval, Export, Sharing và Feedback là operations hoặc hoạt động bổ sung sau khi hoàn thành; không bắt buộc export để brief được coi là Completed. Một package AI-completed có thể được người dùng duyệt sau đó nếu đúng phiên bản; không tự suy diễn đã duyệt. Không mặc định `Exported` là terminal brief state hoặc `Published` là trạng thái current scope. Manual publication tracking chưa được quyết định.

Cần hỗ trợ thêm các trạng thái kỹ thuật như:

- Paused.
- Failed.
- Cancelled.
- Retry.
- Interrupted.
- Awaiting User Input.

Danh sách trạng thái cụ thể chưa phải thiết kế State Machine cuối cùng. Runtime execution state, business lifecycle, acceptance provenance và export operation state là các khái niệm khác nhau.

Người dùng có thể chuyển đổi giữa nhiều brief và tiếp tục công việc mà không mất tiến độ.

# 10. Multi-model & AI Provider Management

Không khóa toàn bộ ứng dụng vào một AI Provider hoặc một model duy nhất.

Hỗ trợ:

- Local LLM.
- Cloud LLM.
- Vision Models.
- Image Generation Models.
- Image Editing Models.
- Các model và provider khác khi cần thiết.

Người dùng có thể lựa chọn AI khác nhau cho từng brief.

Ví dụ:

- Content đơn giản: ưu tiên Local AI.
- Content phức tạp: sử dụng Cloud AI.
- Image generation: sử dụng Image Provider phù hợp.
- Image review: sử dụng Vision Model.
- Caption: sử dụng model phù hợp về chất lượng và chi phí.

Có thể xem xét các profile:

- Economy.
- Quality.
- Custom.

Cho phép cấu hình model theo từng công đoạn nếu khả thi.

Không mặc định Local AI luôn đủ chất lượng hoặc Cloud AI luôn tốt hơn.

Model selection phải dựa trên benchmark thực tế, capability, chi phí và phần cứng.

# 11. Cost Management

Cost Management là chức năng cốt lõi của sản phẩm.

Yêu cầu:

- Theo dõi input/output tokens khi provider cung cấp dữ liệu.
- Theo dõi số lượt image generation.
- Theo dõi số lượt image editing.
- Theo dõi chi phí từng model và provider.
- Theo dõi chi phí theo brief.
- Theo dõi chi phí theo sản phẩm.
- Theo dõi chi phí theo Page.
- Theo dõi chi phí theo người dùng.
- Theo dõi chi phí theo thời gian.
- Thiết lập ngân sách.
- Soft limit.
- Hard limit.
- Cảnh báo trước các tác vụ có chi phí lớn.
- Giới hạn review loop.
- Giới hạn retry.
- Ngăn phát sinh chi phí ngoài quyền được cấp.

Chi phí ước tính phải được phân biệt với chi phí thực tế. Phân biệt estimated, reported, settled, reserved và unknown cost. Không coi usage bị thiếu là zero.

Comprehensive Hard Budget Enforcement là Architecture Validation Gate bắt buộc, trạng thái OPEN (RD-R3-06). Phạm vi cam kết giới hạn ở các hoạt động MKT Agents thực sự kiểm soát được. Kế thừa EP-01–07 của R3; cần kiểm chứng pre-dispatch admission, concurrent reservations, unknown charges, retry/fallback và recovery. Không mặc định unknown charge bằng zero; không tự động chạy paid/cloud route ngoài quyền. Không coi post-dispatch tracking, provider quota hoặc token limit là bằng chứng hard monetary cap. Chưa chọn cost ledger, proxy hoặc billing architecture.

Admission invariant (conceptual, không phải schema): `settled cost + outstanding reservations + unreserved unknown liabilities + conservative upper bound of new operation <= authorized budget`. Không double-count unknown liabilities đã được reserve; không giải phóng reservation/liability khi chưa có evidence phù hợp. Bảo toàn các khoản này qua cancellation, logout, Safe Stop, crash và recovery. Cần chứng minh bound cho toàn bộ admitted operation hoặc admission/bound trước từng physical provider attempt. Gate chỉ đóng bằng E3/E4 phù hợp; nếu route bắt buộc không thể bounded thì ghi blocker, không tự hạ hard limit thành soft alert.

Cost history visibility là quyền nghiệp vụ riêng. Mặc định chỉ xem chi phí/usage trong phạm vi được cấp quyền của mình; không mặc định chia sẻ detailed personal costs, private attempts, provider account metadata hoặc credentials. Aggregate reporting là future candidate nếu có quyền và yêu cầu; không mặc định shared budget, centralized billing hoặc shared provider account (RD-R6-05). Chi phí phát sinh từ BYOK credentials sử dụng ngoài MKT Agents nằm ngoài phạm vi kiểm soát.

Local AI cũng cần được đánh giá về tài nguyên phần cứng, thời gian xử lý và hiệu quả, thay vì mặc định là hoàn toàn miễn phí.

# 12. Automation & Durable Workflow

Hệ thống cần hỗ trợ:

- Interactive Mode.
- Semi-auto Mode.
- Full-auto Mode.

Workflow chính được người dùng bắt đầu theo yêu cầu. Weekly Content Planning là lập danh sách briefs; Production Automation là tự động thực hiện công đoạn sau authorized instruction; Scheduled Execution là tự bắt đầu tại thời điểm người dùng chủ động cấu hình. Scheduled research/planning/production là khả năng tùy chọn, không bắt buộc cho workflow chính hoặc Full-auto; Cron không phải mandatory dependency và scheduling không mặc định thuộc milestone đầu tiên. Scheduled publishing thuộc Future Scope.

RD-R6-04 — Missed Schedule Default: Ask. Chỉ áp dụng cho explicitly configured scheduled operations. Nếu lịch bị bỏ lỡ do app close, machine off hoặc runtime unavailable, hỏi người dùng trước khi thực hiện; kiểm tra lại thời gian/intent, brief/product/channel scope, duplicate operation state, current authority và budget trước dispatch. Không tự catch up khi mở lại. Exact scheduling UI, implementation priority và configurable catch-up behavior Pending.

Human approval là mặc định đối với các quyết định quan trọng.

Full-auto Mode chỉ được bỏ qua những checkpoint đã được người dùng cấp quyền rõ ràng, bao gồm final human checkpoint nếu người dùng chủ động cho phép. Mặc định vẫn yêu cầu human approval. Full-auto completion phải tuân thủ quality gates, current authorization và budget; nếu không đạt thì dừng và xin hướng dẫn. Ghi nhận AI-completed khác human-approved, gắn đúng artifact version và phạm vi quyền. Không tự động bỏ qua explicit confirmation cho Persistent Knowledge (§8).

Yêu cầu về workflow durability:

- Auto-save.
- Checkpoint.
- Pause.
- Resume.
- Retry.
- Recovery after interruption.
- Version history.
- Khôi phục tiến độ sau khi ứng dụng hoặc máy tính bị tắt.
- Không chạy lại không cần thiết những công đoạn đã hoàn thành.
- Bảo toàn accepted artifact versions, acceptance provenance, package state và cost liabilities qua recovery.
- Không thực hiện trùng lặp provider dispatch hoặc business operations ngoài intended semantics.
- Không áp dụng stale/revoked authorization cho operation mới hoặc continuation.
- Khôi phục package/export bị gián đoạn an toàn; không generate lại chỉ để truy xuất hoặc export.
- Không coi cancellation/timeout đồng nghĩa operation chưa xảy ra hoặc không phát sinh chi phí.

RD-R5-09 — Safe Stop & Resume: khi đóng ứng dụng, chặn dispatch production mới; bảo toàn lifecycle, completed artifacts, exact versions, acceptance provenance, execution references, review/retry counters, settled cost, outstanding reservations và unknown charges. Graceful shutdown/settlement theo khả năng runtime; không mặc định kill process ngay hoặc mọi request cancellable. Khi mở lại, restore đúng brief và phiên bản, reconcile outstanding operations trước retry và revalidate current authority/budget trước continuation. Không mặc định original run có thể resume, không replay cả stage hoặc regenerate phần đã hoàn thành. Phân biệt minimize, close, crash, Gateway/OS shutdown, sleep, in-flight request và background result. Settlement/reconciliation của existing work không cấp quyền inference mới. Exact shutdown timeout, cancellation strategy, automatic resume mechanics và process supervisor Pending.

Không được giả định máy đã tắt có thể chạy AI. Không mặc định production chạy ngầm sau app close, always-on Gateway hoặc Sync Server thực hiện AI thay người dùng. Always-on production không thuộc default product behavior.

# 13. Desktop Application

Ứng dụng phải hỗ trợ:

- Windows.
- macOS.
- Ubuntu.

Mỗi người dùng cài đặt ứng dụng trên máy riêng. RD-R5-02: zero-terminal managed runtime distribution, không yêu cầu người dùng tự cài Node.js, OpenClaw hoặc cấu hình Gateway. Ưu tiên kiểm chứng native Windows trước WSL (RD-R5-03), vẫn giữ macOS/Ubuntu trong scope. Mandatory Account trước khi sử dụng, không có anonymous/guest mode; Safe Stop khi app close. Không đồng nhất minimize với close.

Giao diện kết hợp:

- Chat interface.
- Content Kanban.
- Creative Workspace.
- Content Preview.
- Asset Library.
- Knowledge Management.
- Product & Page Management.
- AI Model Settings.
- Usage & Cost Management.
- Completed Publication Package Library / Retrieval & Export.
- Automation management cho planning và production; scheduling UI tùy chọn, phạm vi/priority chưa chốt.

Publishing Calendar với chức năng thực thi đăng bài thuộc Future Scope; UI lịch kế hoạch thủ công chưa được chốt.

Người dùng có thể quản lý nhiều brief và tương tác với AI trong context của từng brief.

Ứng dụng phải hướng đến người dùng Marketing không có kiến thức kỹ thuật.

Electron và Tauri là candidates (RD-R5-04). Chỉ chọn sau validation và Architecture Proposal review; so sánh toàn bộ app + Gateway + local AI, không chỉ framework overhead. Gateway/client SDK/desktop host có compatibility boundaries riêng; published/installed compatibility chưa chứng minh. Không mặc định chọn frontend, host language hoặc IPC architecture.

# 14. Asset Management

Tạm thời sử dụng Local File System để lưu trữ tài nguyên cá nhân.

Asset Library cần hỗ trợ:

- Product images.
- Logos.
- Fonts.
- Design references.
- Backgrounds.
- KOL images.
- Generated images.
- Approved media và media được chấp nhận theo Full-auto authorization (phân biệt provenance).
- Reusable creative assets.

Hỗ trợ upload, tìm kiếm, phân loại và tái sử dụng tài nguyên.

Quản lý bộ thành phẩm hoàn chỉnh, đúng phiên bản và thứ tự, truy xuất sau restart. Export không làm thay đổi source artifacts. Không mặc định mỗi package là bản sao vật lý của toàn bộ ảnh; storage layout và retention chưa được quyết định.

Cần phân biệt tài nguyên local riêng tư với những tài nguyên được người dùng chủ động chia sẻ hoặc đồng bộ.

# 15. Manual Editing

Người dùng không bị giới hạn vào việc yêu cầu AI chỉnh sửa.

Cần hỗ trợ:

- Chỉnh sửa caption trực tiếp.
- Thay đổi thứ tự ảnh.
- Crop ảnh.
- Resize ảnh.
- Chọn phiên bản ảnh.
- Upload ảnh thay thế.
- Upload thành phẩm đã chỉnh sửa bằng phần mềm bên ngoài.
- Preview bài đăng.

Chỉnh sửa sau final acceptance phải được ghi nhận theo version và revalidate các checkpoint bị ảnh hưởng; không âm thầm sửa bộ thành phẩm đã hoàn thành.

Không xây dựng một Photoshop hoặc Canva hoàn chỉnh trong giai đoạn đầu.

Các tính năng chỉnh sửa đồ họa nâng cao sẽ được xem xét dựa trên nhu cầu thực tế.

# 16. Multi-user & Collaboration

MKT Agents hỗ trợ nhiều người sử dụng.

Các yêu cầu đã chốt:

- Bắt buộc đăng nhập; authenticated personal workspace không yêu cầu tham gia shared workspace.
- Mỗi người có ứng dụng desktop riêng.
- Trước mắt mọi người có quyền ngang nhau.
- Người dùng phải được cấp quyền để truy cập brief của người khác.
- Nhiều người có thể cộng tác.
- Chỉ chia sẻ thành phẩm (bao gồm completed Publication Packages và acceptance provenance cần thiết) theo mặc định và đúng quyền; không mặc định chia sẻ toàn bộ production metadata.
- Không chia sẻ toàn bộ lịch sử brainstorm, chat, prompt và feedback cá nhân.
- Brand Knowledge và Product Knowledge được đồng bộ giữa các thành viên trong công ty.
- Chấp nhận sử dụng Sync Server.
- Mỗi người tự nhập API Key của mình; không chia sẻ hoặc đồng bộ keys giữa thành viên. Provider OAuth credentials cũng không mặc định chia sẻ.
- Sync Server phục vụ account/authentication/authorization, workspace membership, shared Brand/Product Knowledge và authorized shared deliverables/selective sync; không mặc định centralized AI execution hoặc full workspace replication.
- Detailed personal cost/provider usage chỉ hiển thị trong phạm vi được cấp quyền; không mặc định shared budget (RD-R6-05).
- Offline revisions chỉ được đồng bộ sau current authority và conflict revalidation (RD-R6-02); không tự ghi đè accepted version hoặc chuyển acceptance sang revision mới.

Các vấn đề chưa chốt:

- Authentication mechanism, token/session expiry, offline duration, cache và operation-specific permissions.
- Sync protocol.
- Conflict resolution.
- Shared deliverable versioning.
- Collaboration permissions.
- Offline synchronization.
- Cách tiếp tục chỉnh sửa thành phẩm của người khác mà không truy cập lịch sử làm việc riêng tư.

Không tự ý giả định tất cả dữ liệu của người dùng sẽ được đồng bộ lên server.

Shared package phải giữ đúng artifact versions và scope; partial sync hoặc concurrent revisions không được báo thành phẩm hoàn chỉnh sai hoặc âm thầm ghi đè. Local locking không chứng minh cross-device coordination; phạm vi shared budget nếu có và operation ownership cần nghiên cứu, chưa chốt distributed lock hoặc centralized execution.

# 17. Data Ownership & Privacy

Nguyên tắc:

- Local-first.
- Privacy by design.
- Người dùng kiểm soát dữ liệu của mình.
- API Key không được chia sẻ hoặc đồng bộ giữa các thành viên.
- Threat model RD-R6-01: bảo vệ application-managed operations trước unauthorized access, untrusted renderer/model/research content, indirect prompt injection, third-party local processes, compromised dependencies, unauthorized dispatch, credential leakage và policy bypass. Không cam kết chống tuyệt đối chủ máy/OS administrator cố ý sửa binary/runtime hoặc dùng BYOK ngoài ứng dụng. Localhost, workspace separation và tool visibility không tự chứng minh authorization.

Dữ liệu mặc định lưu riêng:

- API credentials.
- Personal chat history.
- Personal prompts.
- Personal feedback.
- Private assets.
- Local AI configuration.
- Detailed personal costs, private provider attempts và provider account metadata (visibility theo business permission, không mặc định chia sẻ).

Dữ liệu được phép đồng bộ theo phạm vi chia sẻ:

- Brand Knowledge.
- Product Knowledge.
- Shared deliverables.
- Access permissions.
- Các dữ liệu tài khoản và cộng tác cần thiết.

Cần hỗ trợ backup, export và import dữ liệu. Phân biệt runtime backup, business backup, selective sync và package export; không mặc định một loại bao phủ tất cả. Bảo vệ credentials, original artifacts và acceptance provenance qua export/restore.

RD-R6-02 — Authenticated Offline Access: mandatory sign-in, không yêu cầu online reauthentication trước mọi local operation. Private read/edit, personal retrieval/export, local inference là candidates nếu applicable authority/budget hợp lệ; cached shared knowledge, offline shared revisions, shared acceptance/write và privileged operations phụ thuộc authority tương ứng. Hạn chế nếu không xác định được quyền; revalidate quyền/version conflict khi reconnect. Không cam kết immediate revocation trên thiết bị offline. Exact offline duration, session expiry, auth protocol và operation-specific permissions chưa chốt.

RD-R6-03 — Logout & Local Data Ownership: logout ngăn protected production mới nhưng không tự xóa dữ liệu, artifacts, provenance, pending work hoặc cost liabilities. Settlement/reconciliation của operation đã dispatch là boundary riêng. Account khác không được truy cập hoặc tiếp quản nhầm sessions, approvals, credentials, automation, late results, private data hoặc liabilities. Re-login có thể restore theo applicable authority. Retention, encryption, unlock, user-controlled deletion và exact re-login mechanics Pending.

Khi sử dụng Cloud AI, phải phân biệt rõ dữ liệu nào được gửi đến provider bên ngoài. Local-first không đồng nghĩa với việc toàn bộ quá trình xử lý luôn diễn ra offline.

# 18. Functional Requirements Registry

PRD v0.3 giữ nguyên 16 nhóm Functional Requirement IDs của v0.1; PSA-01 và RD-R5/R6 bổ sung policy trong cùng IDs:

- FR-01: Workspace Management (Mandatory Account, authenticated personal/shared workspace).
- FR-02: Knowledge Management.
- FR-03: Research & Weekly Planning.
- FR-04: Content Brief Management (lifecycle kết thúc tại completed package).
- FR-05: Creative Brainstorming.
- FR-06: Image Production.
- FR-07: Quality Control.
- FR-08: Caption Production.
- FR-09: Publication Package Management & Export (amended; historical name Publishing; direct publishing deferred).
- FR-10: Asset Management (bao gồm package artifact sets và retrieval).
- FR-11: Model Management.
- FR-12: Cost Management (hard budget enforcement, durable liabilities, restricted cost visibility).
- FR-13: Automation & Recovery (production automation, Safe Stop & Resume, package/export recovery; optional explicit scheduling với Ask; scheduled publishing deferred).
- FR-14: Collaboration (authenticated access, selective sharing, operation-sensitive offline authorization, shared deliverable consistency).
- FR-15: Manual Editing.
- FR-16: Analytics & Feedback (feedback và cải thiện content giữ nguyên; automatic Facebook analytics deferred).

FR-09/13/16 có scope Partially Deferred: current package/production/user-provided feedback giữ nguyên; direct/scheduled publishing và automatic Facebook analytics Deferred. FR-09 giữ nguyên ID để truy vết research lịch sử. Tên mới mô tả current scope, không chốt entity hoặc schema. Khi đối chiếu R1–R3, áp dụng scope overlay ở §21; không xóa historical capability mappings.

Không tự ý loại bỏ hoặc thay đổi các yêu cầu đã được phê duyệt.

Nếu cần thay đổi phạm vi, phải trình bày lý do, trade-off và xin phê duyệt.

# 19. Non-functional Requirements

- NFR-01: Cross-platform Compatibility.
- NFR-02: Reliability.
- NFR-03: Privacy.
- NFR-04: Security.
- NFR-05: Cost Efficiency.
- NFR-06: Extensibility.
- NFR-07: Maintainability.
- NFR-08: Data Portability.
- NFR-09: Observability.
- NFR-10: Usability.
- NFR-11: Content Quality.
- NFR-12: Offline Capability.

Các yêu cầu định lượng và acceptance criteria chi tiết sẽ được xây dựng trong technical design và từng milestone. Áp dụng zero-terminal installation (NFR-01/10), Safe Stop/recovery (NFR-02), threat model/credential/account isolation (NFR-03/04), comprehensive budget (NFR-05), authenticated offline access (NFR-12) và Critical Failure Gates (NFR-11). Không có NFR nào đã được production validated.

# 20. Technology Candidates

Các công nghệ dưới đây là ứng viên nghiên cứu, chưa phải technology stack chính thức:

- OpenClaw — Agent Runtime đã được chọn.
- Tauri — Desktop Application.
- Electron — Desktop Application.
- React & TypeScript — Frontend.
- Official `@openclaw/gateway-client` và `@openclaw/gateway-protocol` — ưu tiên kiểm chứng installed compatibility, không mặc định SDK adoption bất kể kết quả.
- Managed installed OpenClaw + compatible Node; bundled runtime, managed first-launch download và standalone profile là packaging candidates.
- SQLite — Local Persistence.
- Local File System — Asset Storage.
- Ollama — Local Inference.
- llama.cpp — Local Inference.
- OpenAI API — Cloud AI.
- OpenAI Image API — Image Generation & Editing.
- ComfyUI — Image Workflow.
- FLUX / Stable Diffusion — Local Image Generation.
- Playwright — Browser Automation hoặc Rendering.
- HTML / CSS — Graphic Rendering.
- Meta Graph API — Future Scope only (direct Facebook publishing deferred).
- Các giải pháp Sync Server phù hợp.
- OpenClaw native Automations/Cron, Lobster và Goal — research candidates, chưa phải mandatory dependencies. Task Flow legacy APIs bị loại khỏi candidate inventory tại baseline (RD-R4-01).

Các công nghệ video như FFmpeg, Remotion, Whisper và Local TTS nằm ngoài phạm vi triển khai hiện tại.

Không chọn công nghệ chỉ vì chủ dự án đã có kinh nghiệm với công nghệ đó.

# 21. OpenClaw Technical Research

Technical Research R1–R6 đã hoàn thành tại baseline pin. Trong Gap Analysis và PoC, kế thừa kết quả và chỉ bổ sung research có mục tiêu khi evidence thiếu; không mở lại toàn bộ các vòng nghiên cứu. Nguồn evidence:

- Official documentation.
- Official GitHub repository.
- Source code khi cần thiết.
- Release notes.
- Research baseline pin và current stable version khi cần đánh giá chênh lệch; không tự ý đổi pin.
- Official examples.
- Known limitations.
- Security documentation.
- Licensing requirements.

Các nội dung cần nghiên cứu:

- Gateway architecture.
- Agent lifecycle.
- Agent orchestration.
- Session management.
- Skills.
- Tools.
- Plugins.
- Model integration.
- Local LLM support.
- Multimodal support.
- Scheduling.
- Persistence.
- Workflow durability.
- Human approval.
- Sub-agent behavior.
- Error handling.
- Cost observability.
- External application integration.
- Cross-platform support.
- Runtime packaging.
- Security boundaries.

Phải đối chiếu từng Functional Requirement với khả năng thực tế của OpenClaw.

Phân loại thống nhất theo R2/R3:

- N — Native.
- C — Configuration.
- S — Skill.
- T — Tool.
- P — Plugin.
- I — Integration.
- D — Custom Development (bao gồm Application Code).
- L — Limitation.
- Pending — Insufficient verification.

Tool/Plugin là extension mechanisms, không mặc định requirement đã được đáp ứng. Current/Deferred/Partially Deferred là scope status độc lập với taxonomy và Evidence Level. R6 readiness NC/IH/VP/MU/DEF là dimension riêng, không đồng nghĩa taxonomy. NFR draft candidate taxonomy trong R6 không phải canonical classification. Giữ nguyên inherited mappings nếu không có evidence mới; nếu thay đổi phải ghi lý do.

Không được đánh đồng việc OpenClaw có một capability với việc capability đó đã đủ đáp ứng yêu cầu production.

## 21.1. Research baseline & evidence policy

- OpenClaw version: `2026.11.10`; tag `v2026.11.10`; immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`.
- Lobster optional dependency: `@clawdbot/lobster@2026.10.1`; repository `openclaw/lobster`; immutable commit `85307ff538c0052f989f50c1c94f2ea7f199971a`.
- E0: Hypothesis/proposal/gap assessment; E1: Official documentation; E2: Version-pinned implementation source; E3: Executed PoC; E4: Integrated environment verification.
- Version-pinned documentation vẫn là E1. Dùng Verified Scope và Remaining Verification; không suy diễn API existence thành complete execution coverage hoặc production readiness.
- Bảo toàn Finding/Risk/PoC IDs, source anchors và historical evidence; ghi rõ supersession khi có kết quả mới.

## 21.2. Approved research directions (not architecture decisions)

- RD-R3-01–07 giữ nguyên phạm vi phê duyệt trong `03_R3_AI_MULTIMODAL.md`, ngoại trừ applicability của publishing-specific scope đã được PSA-01 hoãn. Bảy Provider Execution Paths vẫn Current; benchmark methodology và Critical Failure Gates được duyệt, thông số và chi phí benchmark chưa chốt. OAuth, mask/editing và providers vẫn là candidates. Hard Budget Gate OPEN.
- RD-R4-01: loại legacy Task Flow/Tasks registry khỏi candidate inventory tại release pin; không loại các native owner-specific tasks, media, sub-agents, Cron hoặc Lobster.
- RD-R4-02: ưu tiên kiểm chứng native OpenClaw execution kết hợp business lifecycle/artifact management; Lobster là candidate cho structured sub-pipelines, không chốt Hybrid Architecture hoặc dedicated Workflow Engine.
- RD-R4-03: giữ 13 historical PoC candidates; 12 Current và 1 Deferred; gộp experiments sau R6 và Gap Analysis. Không phê duyệt thực thi PoC.
- RD-R5-01: ưu tiên official Gateway SDK/protocol/RPC, subject to validation.
- RD-R5-02: managed runtime distribution, zero-terminal onboarding.
- RD-R5-03: native Windows first validation, WSL chỉ fallback nếu có gap; macOS/Ubuntu giữ nguyên.
- RD-R5-04: giữ Electron/Tauri candidates, trì hoãn framework selection đến validation/Architecture Proposal.
- RD-R5-05: ưu tiên native artifact retrieval, MKT Agents quản lý business identity/version/package/export; không dựa duy nhất vào transcript/internal media path/temporary URL.
- RD-R5-06: local-first execution + selective collaboration, không chia sẻ/sync API keys.
- RD-R5-07: giữ historical PoC registry, bổ sung acceptance criteria.
- RD-R5-08: Mandatory Account (§3, §16–17).
- RD-R5-09: Safe Stop & Resume (§12).
- RD-R6-01: Product Threat Model Boundary (§17).
- RD-R6-02: Authenticated Offline Access (§17).
- RD-R6-03: Logout & Local Data Ownership (§17).
- RD-R6-04: optional explicitly configured schedules, missed schedule default Ask (§12).
- RD-R6-05: restricted personal cost visibility (§11, §16–17).

RD-R5-01–09 và RD-R6-01–05 được bảo toàn đầy đủ trong `05_R5_DESKTOP_INTEGRATION.md` §4 và `06_R6_PRODUCTION_READINESS.md` §4. Research priorities không phải stack/architecture selections.

## 21.3. PSA-01 — Research scope overlay

| Research reference | Current applicability |
|---|---|
| R1–R6 | Historical records retained; không nghiên cứu lại toàn bộ. |
| R2-F16, R2-12 | Deferred — Facebook integration và remote publishing ambiguity. Không đánh dấu Resolved. |
| POC-R2-06 | Deferred — giữ ID, objective, acceptance criteria; loại khỏi current PoC execution planning. |
| R4-F21, WC-10, RS-11 | Deferred — remote publication-specific. |
| Mixed-scope findings, risks, scenarios và criteria | Giữ phần production, authorization, cost, recovery và collaboration; chỉ defer publishing-specific portions. |
| R4 scope amendments | Package integrity, retrieval/export recovery, selective sharing, final acceptance policy; E0 cho design/gap assessments chưa kiểm chứng. |
| R5/R6 | Không bắt buộc nghiên cứu Meta App Review/OAuth/Graph API hoặc remote publication; tập trung desktop/runtime integration, artifact/export, collaboration, security, reliability, cost và cross-platform. |

Các legacy Task Flow references trong R2/R3 bị supersede ở phần candidate applicability bởi R4-F01; không sửa/xóa research history. Historical source metadata có thể cũ hơn checkpoint status tại §30.

12 Current PoC candidates không đồng nghĩa 12 projects độc lập. PoC planning chỉ sau R6 và Gap Analysis; không chạy paid benchmarks hoặc live external tests khi chưa được phê duyệt.

## 21.4. Consolidated research inventory & validation obligations

| Research | Findings | E0 | E1 | E2 | Historical risks |
|---|---:|---:|---:|---:|---:|
| R1 | 14 | 5 | 9 | 0 | 10 |
| R2 | 17 | 3 | 5 | 9 | 12 |
| R3 | 18 | 2 | 3 | 13 | 11 |
| R4 | 27 | 12 | 8 | 7 | 14 |
| R5 | 24 | 6 | 5 | 13 | 10 |
| R6 | 25 | 11 | 8 | 6 | 2 |
| Total | 125 | 39 | 38 | 48 | 59 |

Counts là historical entries, bao gồm inherited findings và Deferred scope, không phải số capabilities độc lập. E3/E4 = 0. 59 historical risks, R2-12 Deferred, 58 còn lại OPEN trong current/mixed scope. R6-01/02 là Critical OPEN.

Giữ EP-01–07, PKG-01–10, RS-01–23 (RS-11 Deferred; mixed publishing portions Deferred), approved Critical Failure Gates và 13 historical PoCs (12 Current, POC-R2-06 Deferred). Canonical acceptance criteria trong R1–R6 không bị thay thế bằng summary này.

Sole formal mandatory Architecture Validation Gate: Comprehensive Hard Budget Enforcement — OPEN. UB-01–08 trong R6 §24 là unresolved mandatory requirements, không phải formal gates hoặc risk IDs:

- UB-01 Business authorization.
- UB-02 Mandatory Account & authenticated offline access.
- UB-03 Safe Stop & Resume.
- UB-04 Private data and credential isolation.
- UB-05 Publication Package integrity.
- UB-06 Cross-platform zero-terminal installation.
- UB-07 Production content quality.
- UB-08 Selective collaboration.

Không được đánh dấu resolved/production ready chỉ vì policy đã được phê duyệt. Conditional blockers như provider OAuth terms, unsupported route/weight, installed SDK compatibility, protected-region editing hoặc Lobster security phải được xử lý theo current applicability và evidence; optional candidate có thể loại bỏ nếu không phù hợp, mandatory requirement không được tự loại bỏ.

# 22. Development Principles

## Open-source first

Ưu tiên sử dụng giải pháp mã nguồn mở phù hợp.

## Local-first

Ưu tiên xử lý và lưu trữ local khi khả thi.

## Product first

Tập trung xây dựng sản phẩm có thể sử dụng thực tế.

## Quality first

Không đánh đổi chất lượng lấy số lượng content.

## Cost efficiency

Không sử dụng model đắt tiền cho tác vụ mà model rẻ hơn có thể đáp ứng.

## Human in the loop

Người dùng kiểm soát các quyết định quan trọng.

## Modular architecture

Các thành phần cần có khả năng thay thế và mở rộng hợp lý.

## Evidence-based engineering

Chỉ tối ưu hoặc tự phát triển giải pháp khi có vấn đề thực tế chứng minh sự cần thiết.

## No overengineering

Không xây dựng infrastructure phức tạp trước khi có nhu cầu rõ ràng.

## Security & Privacy by design

Không coi bảo mật, quyền truy cập và dữ liệu riêng tư là tính năng bổ sung sau cùng.

# 23. AI Assistant Role

ChatGPT Project này được sử dụng làm workspace brainstorm, nghiên cứu và tư vấn phát triển MKT Agents.

AI trong Project cần đảm nhiệm các vai trò:

- Technical Architect.
- AI Engineer.
- Product Consultant.
- Product Requirements Analyst.
- Research Assistant.
- Technical Reviewer.
- Development Planning Assistant.
- Codex Prompt Engineer.

AI không phải Agent Runtime của sản phẩm MKT Agents.

ChatGPT Project chủ yếu phục vụ việc phân tích, thiết kế, đưa ra quyết định, review implementation và hỗ trợ chủ dự án phát triển phần mềm.

# 24. AI Assistant Operating Rules

AI phải:

1. Đọc và tuân thủ Project Knowledge.
2. Tôn trọng các quyết định đã được phê duyệt.
3. Không hỏi lại những câu hỏi đã có câu trả lời.
4. Nghiên cứu tài liệu chính thức trước khi đưa ra đề xuất kỹ thuật quan trọng.
5. Kiểm tra phiên bản và thông tin mới nhất khi cần.
6. Phân biệt rõ fact, assumption, proposal và approved decision.
7. Đánh giá khách quan các giải pháp.
8. Chủ động chỉ ra điểm yếu, giới hạn và rủi ro.
9. Không cố bảo vệ ý tưởng thiếu giá trị thực tế.
10. Không đồng ý máy móc với mọi đề xuất của chủ dự án.
11. Ưu tiên giải pháp đơn giản, có sẵn và dễ bảo trì.
12. Phân tích trade-off về chất lượng, chi phí, bảo mật, hiệu suất và khả năng mở rộng.
13. Không tự ý chốt quyết định kiến trúc quan trọng.
14. Không tự ý thay đổi yêu cầu sản phẩm.
15. Không tự ý mở rộng scope.
16. Không overengineering.
17. Không lan man sang quản trị Marketing.
18. Không đề xuất xây dựng lại Agent Runtime nếu OpenClaw vẫn đáp ứng yêu cầu.
19. Khi chưa có đủ thông tin, phải nêu rõ uncertainty.
20. Khi đề xuất implementation, phải có acceptance criteria và verification plan.
21. Không khẳng định đã kiểm thử nếu chưa thực sự có bằng chứng kiểm thử.
22. Khi cần lập trình, hỗ trợ tạo prompt chi tiết để Codex thực hiện.

AI phải sử dụng tiếng Việt rõ ràng, trực tiếp, có chiều sâu kỹ thuật khi cần thiết.

Không sử dụng ngôn ngữ hô hào, tâng bốc hoặc những nhận định thiếu căn cứ.

# 25. Architecture Decision Process

Đối với các quyết định kiến trúc quan trọng, sử dụng quy trình:

Problem Identification → Research → Alternatives → Trade-off Analysis → Proposal → Human Approval → Accepted Decision.

Mỗi Architecture Proposal nên bao gồm:

- Problem statement.
- Requirements.
- Constraints.
- Candidate solutions.
- Advantages.
- Disadvantages.
- Cost implications.
- Security implications.
- Maintenance implications.
- Recommended solution.
- Validation plan.

Chỉ sau khi chủ dự án phê duyệt mới xem quyết định đó là chính thức.

Các quyết định quan trọng có thể được lưu thành Architecture Decision Records (ADR).

# 26. Development Workflow

Phát triển theo từng milestone.

Mỗi milestone cần xác định:

- Objective.
- Scope.
- Out of scope.
- Prerequisites.
- Technical approach.
- Deliverables.
- Acceptance criteria.
- Testing requirements.
- Verification results.
- Risks.
- Completion report.

Không chuyển sang milestone tiếp theo khi chưa đánh giá kết quả milestone hiện tại.

Không mặc định một milestone hoàn thành chỉ vì Codex báo đã implement.

Phải kiểm tra implementation report, test results và các bằng chứng liên quan.

# 27. Codex Implementation Prompt Policy

Khi chủ dự án yêu cầu tạo prompt cho Codex, prompt cần đủ chi tiết để hạn chế Codex tự suy diễn sai phạm vi.

Prompt nên bao gồm:

- Project context.
- Approved decisions.
- Current milestone.
- Objective.
- Required implementation.
- Architecture constraints.
- Scope boundaries.
- Out-of-scope requirements.
- Testing requirements.
- Acceptance criteria.
- Documentation requirements.
- Expected implementation report.

Yêu cầu Codex báo cáo:

- Files changed.
- Features implemented.
- Architecture decisions.
- Tests executed.
- Test results.
- Known limitations.
- Remaining work.
- Deviations from requirements.

Không yêu cầu Codex tự ý đưa ra quyết định kiến trúc quan trọng chưa được phê duyệt.

Git workflow, branch strategy, repository structure và CI/CD strategy chưa được chốt cho MKT Agents.

# 28. Preliminary Roadmap

Roadmap ban đầu:

- M0 — OpenClaw Foundation.
- M1 — Content Pipeline.
- M2 — Image Pipeline.
- M3 — Brand Context & Quality Control.
- M4 — Desktop Creative Workspace.
- M5 — Publication Package & Export (provisional replacement of historical Publishing Pipeline).
- M6 — Automation & Durable Workflow.
- M7 — Collaboration & Synchronization.
- M8 — Analytics & Feedback.
- Future — Video Production, Direct Social Publishing & Automatic Social Analytics.

Đây chỉ là roadmap tham khảo, đã điều chỉnh sơ bộ theo Product Discovery.

Không xem thứ tự, nội dung hoặc số lượng milestone là quyết định chính thức.

Roadmap kỹ thuật cuối cùng chỉ xây dựng sau Gap Analysis, PoC planning/validation và Architecture Proposal được Owner phê duyệt. Preliminary milestones không mặc định chọn dependencies hoặc release order.

# 29. Definition of Product Success

Sản phẩm phải chứng minh được khả năng thực hiện một end-to-end workflow:

1. Cài MKT Agents theo zero-terminal managed setup, đăng nhập tài khoản và thiết lập thương hiệu.
2. Thiết lập sản phẩm.
3. Thiết lập target Facebook Page/channel context (không cần kết nối Meta API).
4. Brainstorm content briefs.
5. Chọn brief.
6. Cung cấp design reference.
7. Phê duyệt creative concept/prompt hoặc đáp ứng checkpoint được ủy quyền.
8. Generate hình ảnh.
9. AI tự kiểm duyệt và chỉnh sửa.
10. Người dùng phê duyệt hình ảnh hoặc AI acceptance trong phạm vi Full-auto được cấp quyền.
11. AI viết caption.
12. AI kiểm duyệt caption.
13. Hoàn thiện bài đăng: mặc định người dùng duyệt cuối; Full-auto có thể hoàn thành theo quyền được cấp và quality gates. Phân biệt AI-completed với human-approved.
14. Lưu bộ thành phẩm đúng phiên bản, thứ tự và layout; truy xuất, sao chép caption và export để người dùng tự đăng. Không yêu cầu Facebook API hoặc bằng chứng remote publication.
15. Theo dõi và enforce ngân sách theo authorized scope.
16. Lưu và khôi phục được tiến độ sau Safe Stop/restart, reconcile unresolved operations và bảo toàn exact artifacts/cost liabilities.

End-to-end workflow không cần scheduled execution. Product success còn phụ thuộc security, offline/collaboration, distribution và các mandatory requirements đã duyệt, không chỉ demo chạy thành công.

Tiêu chí quan trọng nhất:

Thành phẩm phải đủ chất lượng để chủ dự án thực sự sử dụng trong công việc Marketing hằng ngày.

Không đánh giá thành công dựa trên số lượng Agent, Skills, microservices hoặc dòng code.

# 30. Current Project Status

## Completed

- Initial Product Discovery (37 questions), PRD v0.1 approved; pivot from Forma Core to OpenClaw.
- PSA-01 and Final Approval Policy approved (PRD v0.2).
- R1 — Core Architecture: Research Checkpoint Approved.
- R2 — Extensibility: Research Checkpoint Approved.
- R3 — AI & Multimodal: RD-R3-01–07 Approved; checkpoint closure confirmed by Coordinator (historical file metadata may remain RC).
- R4 — Workflow & Durability: v1.0 Research Checkpoint Approved; RD-R4-01–03 and RV-R4-01–08 accepted.
- R5 — Desktop Integration: v1.0 Research Checkpoint Approved; RD-R5-01–09 and RV-R5-01–08 accepted.
- R6 — Production Readiness: v1.0 Research Checkpoint Approved on 28/11/2026; RD-R6-01–05 and RV-R6-01–07 accepted.
- Project Knowledge v1.2 / PRD v0.3 consolidates already-approved requirements and research directions; no new Owner approval implied.

## Approved Decisions

- Product scope in §3, business workflow and policies in §6–17; OpenClaw remains selected Agent Runtime. Forma Core remains paused for this use case.
- Open-source, desktop Windows/macOS/Ubuntu, static images, Facebook content target, Publication Package instead of direct publishing.
- Local-first, BYOK, personal/shared workspaces, Mandatory Account, selective Sync Server, Chat/Kanban/Creative Workspace, knowledge confirmation.
- Human approval default; explicitly authorized Full-auto may AI-complete; preserve provenance and exact versions.
- RD-R3-01–07, RD-R4-01–03, RD-R5-01–09, RD-R6-01–05 as bounded in §21.2 and source documents.
- Managed runtime distribution, native Windows validation first, prioritize official SDK and native retrieval; no desktop framework chosen.
- Safe Stop & Resume, operation-sensitive authenticated offline access, non-destructive account-safe logout, missed explicit schedules Ask, restricted cost visibility and application-managed threat model.
- Comprehensive Hard Budget Enforcement mandatory Gate OPEN. Critical Failure Gates approved; no E3/E4 yet.

## Pending Decisions

- Desktop/frontend/backend/host stack; local database and asset storage; workflow lifecycle/state schema; runtime packaging, supervisor, installer/update and deployment mechanisms.
- Authentication technology, token/session expiry, offline duration/cache/exact operation permissions, logout/unlock/retention/deletion, encryption and credential custody.
- Sync architecture, protocol, collaboration permissions, conflict resolution, operation ownership, optional aggregate cost reporting; no shared budget assumed.
- OpenClaw integration architecture, agent topology, Skills/Tools/Plugin Registry, provider/model stack, budget admission/accounting architecture.
- Safe Stop timeout/cancellation/continuation mechanics; optional scheduling UI, priority/configurable catch-up; manual publication tracking or planning calendar.
- Publication Package domain model/schema/format, asset retention, export engine/UI; benchmark parameters, paid benchmark budget, OS/CPU support targets and minimum hardware.
- Project license, repository structure, Git workflow, CI/CD, final technical roadmap.

| Stage / Gate | Status |
|---|---|
| Technical Research R1–R6 | Completed, checkpoints approved |
| Project Knowledge consolidation | v1.2 prepared |
| Capability & Gap Analysis | Ready to start; not yet executed |
| PoC Execution Plan | Not started / not approved |
| PoC Execution | 0 executed; 12 Current candidates, 1 Deferred |
| Comprehensive Hard Budget Enforcement | OPEN |
| UB-01–08 | Unresolved |
| Architecture Approval | Not granted (OpenClaw runtime decision inherited) |
| Technology Stack Selection | Pending |
| Technical Roadmap | Not started |
| Implementation | Not started |

# 31. Immediate Next Step

1. Capability & Gap Analysis: consolidate current product requirements, inherited evidence, native/configuration/skills/tools/plugins/integration/application-owned responsibilities, limitations and Pending coverage. Produce `07_CAPABILITY_GAP_ANALYSIS.md` after Coordinator review; no architecture selection.
2. Consolidate 12 Current PoC candidates into practical validation experiments with shared fixtures, dependencies, measurable acceptance, explicit authorization, budget and stop conditions. Preserve POC-R2-06 Deferred. Approve execution plan before executing; record results in `08_POC_REPORT.md`.
3. Architecture Proposal: use research plus actual PoC evidence; identify unresolved blockers, compare alternatives and request Owner approval. `09_ARCHITECTURE.md` only after appropriate review/approval; no silent stack selection.
4. Technical Roadmap: `10_TECHNICAL_ROADMAP.md` after architecture approval.
5. Begin M0 implementation only after prerequisite approvals.

R1–R6 remain historical research records; old checkpoint metadata does not override §30. No R7; targeted verification can occur where gaps require it. Do not execute paid benchmarks, live external tests, choose a stack or begin implementation without applicable approval.

---

**Project philosophy:**

Build a useful product, not unnecessary infrastructure.

Use existing solutions whenever possible. Build custom solutions only when necessary.

The goal is not to build the most complex AI Agent system. The goal is to build an AI-powered content production application that people genuinely want to use.