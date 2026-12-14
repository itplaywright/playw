export type Copy = [string, string, string]

type Brief = [title: Copy, outcome: Copy, checks: Copy]

// Existing Premier board task IDs preserve role assignments and submission history.
export const premierPaidBriefs: Record<number, Brief> = {
    83: [
        ["Спільний smoke-набір каталогу", "Общий smoke-набор каталога", "Shared catalog smoke suite"],
        ["Команді потрібен швидкий сигнал, що каталог доступний після релізу.", "Команде нужен быстрый сигнал о доступности каталога после релиза.", "The team needs a quick signal that the catalog works after release."],
        ["Два незалежні тести перевіряють Upcoming Events і Events Calendar. Адреса сайту задається разом, а звіт показує, який шлях зламався.", "Два независимых теста проверяют Upcoming Events и Events Calendar. Адрес задаётся в одном месте, а отчёт показывает, какой путь сломался.", "Two independent tests verify Upcoming Events and Events Calendar. Configure the site URL once and identify the failing journey in the report."],
    ],
    85: [
        ["Пошук за видом спорту", "Поиск по виду спорта", "Find events by sport"],
        ["Відвідувач має знаходити події для свого виду спорту з головної.", "Посетитель должен находить события по своему виду спорта с главной.", "Visitors should find events for their sport from the homepage."],
        ["Виберіть вид спорту через Select Sport і натисніть Search. Перевірте, що результат містить події вибраного виду. Візьміть вид спорту з актуального каталогу.", "Выберите вид спорта через Select Sport и нажмите Search. Проверьте, что результат содержит события выбранного вида. Возьмите вид из текущего каталога.", "Choose a sport in Select Sport and click Search. Confirm returned events match the selected sport. Pick a sport represented in the current catalog."],
    ],
    86: [
        ["Пошук за країною", "Поиск по стране", "Find events by country"],
        ["Учасник планує поїздку й хоче бачити події потрібної країни.", "Участник планирует поездку и хочет видеть события нужной страны.", "A participant planning travel needs events in the intended country."],
        ["Виберіть країну з поточного каталогу через Select Country і застосуйте Search. Звірте країну в кожній видимій картці результатів.", "Выберите страну из текущего каталога через Select Country и примените Search. Сверьте страну в каждой видимой карточке результата.", "Choose a country represented in the current catalog using Select Country and apply Search. Verify the country on every visible result card."],
    ],
    87: [
        ["Зміна критеріїв пошуку", "Смена критериев поиска", "Changing search criteria"],
        ["Відвідувач має змінити пошук, не перезавантажуючи каталог вручну.", "Посетитель должен менять поиск без ручной перезагрузки каталога.", "Visitors need to revise their search without manually reloading the catalog."],
        ["Послідовно застосуйте дві країни, для яких є події. Після кожного пошуку дочекайтеся результату й перевірте, що картки попередньої країни не залишилися.", "Последовательно примените две страны, для которых есть события. После каждого поиска дождитесь результата и убедитесь, что карточки предыдущей страны исчезли.", "Apply two countries that have events in sequence. Wait for each search result and verify that cards from the previous country are gone."],
    ],
    89: [
        ["Статус розпроданої події", "Статус распроданного события", "Sold-out event status"],
        ["Учасник має помітити, що місць немає, ще в каталозі.", "Участник должен заметить отсутствие мест ещё в каталоге.", "Participants need to spot sold-out events in the catalog."],
        ["Знайдіть актуальну картку з SOLD OUT і перевірте, що статус видно в межах цієї картки. Якщо таких подій немає, зафіксуйте відсутність тестових даних.", "Найдите актуальную карточку с SOLD OUT и убедитесь, что статус виден внутри неё. Если таких событий нет, зафиксируйте отсутствие тестовых данных.", "Find a current SOLD OUT card and verify the status is visible within that card. Report missing test data if no sold-out event is listed."],
    ],
    90: [
        ["Умови участі на сторінці події", "Условия участия на странице события", "Participation details on an event page"],
        ["Гість має розуміти, де й коли відбудеться забіг, перш ніж приймати рішення про участь.", "Гость должен понимать, где и когда пройдёт забег, прежде чем решать, участвовать ли.", "Guests need to know where and when a race takes place before deciding to participate."],
        ["Відкрийте актуальну подію. Перевірте видимість міста й дати та доступність вкладки Event Information.", "Откройте актуальное событие. Проверьте видимость города и даты и доступность вкладки Event Information.", "Open a current event. Verify that city and date are visible and that Event Information is reachable."],
    ],
    91: [
        ["Прямий вхід на сторінку події", "Прямой вход на страницу события", "Direct entry to an event page"],
        ["Посилання на подію в розсилці має працювати для нового відвідувача.", "Ссылка на событие в рассылке должна работать у нового посетителя.", "A race link shared in a newsletter should work for a new visitor."],
        ["Збережіть адресу з каталогу й відкрийте її в чистому контексті. Звірте шлях і назву з карткою та повторіть перевірку після перезавантаження.", "Сохраните адрес из каталога и откройте его в чистом контексте. Сверьте путь и название с карточкой, затем повторите после перезагрузки.", "Capture a catalog link and open it in a fresh context. Match the path and heading to the original card and repeat after reload."],
    ],
    92: [
        ["Ціни та категорії участі", "Цены и категории участия", "Participation categories and fees"],
        ["Учасник має знайти розділ із цінами до початку реєстрації.", "Участник должен найти раздел с ценами до начала регистрации.", "Participants need to find fee information before starting registration."],
        ["Відкрийте актуальну подію з Categories & Fees. Натисніть вкладку й перевірте видимість її вмісту в межах тієї самої події.", "Откройте актуальное событие с Categories & Fees. Нажмите вкладку и проверьте видимость её содержимого в рамках того же события.", "Open a current event with Categories & Fees. Select that tab and verify its content is visible on the same event page."],
    ],
    93: [
        ["Перемикання вкладок події", "Переключение вкладок события", "Switching event tabs"],
        ["Відвідувач має порівняти вступ, ціни й деталі події на одній сторінці.", "Посетитель должен сравнить описание, цены и детали события на одной странице.", "Visitors should be able to compare the introduction, fees, and event information on one page."],
        ["Пройдіть Introduction → Categories & Fees → Event Information → Introduction. На кожному кроці перевірте відповідний вміст і незмінну назву події.", "Пройдите Introduction → Categories & Fees → Event Information → Introduction. На каждом шаге проверьте нужное содержимое и неизменное название события.", "Follow Introduction → Categories & Fees → Event Information → Introduction. At each step verify the corresponding content and unchanged event heading."],
    ],
    94: [
        ["Пошук організатора події", "Поиск организатора события", "Find the event organizer"],
        ["Учаснику потрібна назва організатора, щоб знати, до кого звертатися з питаннями.", "Участнику нужно название организатора, чтобы знать, к кому обращаться с вопросами.", "Participants need the organizer name so they know whom to contact with questions."],
        ["На актуальній події з секцією Organiser звірте видиму назву організатора з посиланням у навігаційному ланцюжку.", "Для актуального события с секцией Organiser сравните видимое название организатора со ссылкой в навигационной цепочке.", "On a current event with an Organiser section, compare its visible organizer name with the organizer link in the breadcrumb."],
    ],
    95: [
        ["Політика cookies у футері", "Политика cookies в подвале", "Cookie policy in the footer"],
        ["Гість має знайти правила використання cookies з каталогу.", "Гость должен найти правила использования cookies из каталога.", "Guests need access to the cookie policy from the catalog."],
        ["Перейдіть за Cookies і звірте фактичний шлях /legal/cookies та видимий текст документа після переходу.", "Перейдите по Cookies и проверьте путь /legal/cookies и видимый текст документа после перехода.", "Follow Cookies and verify the /legal/cookies destination and visible policy text."],
    ],
    96: [
        ["Два різні документи з умовами", "Два разных документа с условиями", "Distinct terms documents"],
        ["Відвідувач має розрізняти умови участі й умови користування платформою.", "Посетитель должен различать условия участия и условия использования платформы.", "Visitors should be able to distinguish participant terms from platform terms."],
        ["Перейдіть за Terms & Conditions і Terms of Use в окремих прогонах. Звірте шлях із відповідним посиланням та перевірте, що шляхи й документи різні.", "Откройте Terms & Conditions и Terms of Use в отдельных прогонах. Сверьте путь с соответствующей ссылкой и проверьте, что пути и документы различаются.", "Follow Terms & Conditions and Terms of Use in independent runs. Match each destination to its clicked link and verify the paths and documents differ."],
    ],
    97: [
        ["Повернення з події до каталогу", "Возврат из события в каталог", "Return from an event to the catalog"],
        ["Відвідувач порівнює забіги й має повернутися до списку зі сторінки події.", "Посетитель сравнивает забеги и должен вернуться к списку со страницы события.", "Visitors comparing races need a way back to the list from an event page."],
        ["Відкрийте подію, перейдіть за посиланням PremierOnline у навігаційному ланцюжку й перевірте, що головна знову показує Upcoming Events.", "Откройте событие, перейдите по ссылке PremierOnline в навигационной цепочке и убедитесь, что главная снова показывает Upcoming Events.", "Open an event, follow the PremierOnline breadcrumb, and verify the homepage again shows Upcoming Events."],
    ],
    98: [
        ["Вхід до календаря подій", "Вход в календарь событий", "Open the event calendar"],
        ["Відвідувач має мати прямий доступ до повного календаря, зокрема за збереженим посиланням.", "Посетитель должен иметь прямой доступ к полному календарю, в том числе по сохранённой ссылке.", "Visitors need direct access to the full calendar, including from a bookmarked URL."],
        ["Відкрийте /calendar у гостьовому контексті, перевірте Events Calendar й елементи вибору року. Повторіть після перезавантаження.", "Откройте /calendar в гостевом контексте, проверьте Events Calendar и элементы выбора года. Повторите после перезагрузки.", "Open /calendar as a guest and verify Events Calendar and the year controls. Repeat after reloading."],
    ],
    99: [
        ["Перехід між подіями та пакетами", "Переход между событиями и пакетами", "Switch between events and bundles"],
        ["Відвідувач має повернутися з перегляду пакетів до звичайного каталогу.", "Посетитель должен вернуться из просмотра пакетов в обычный каталог.", "Visitors need to return from bundles to the regular event catalog."],
        ["На головній пройдіть All Events → Event Bundles → All Events. Перевірте зміну видимого стану вкладки та повернення карток подій після зворотного переходу.", "На главной пройдите All Events → Event Bundles → All Events. Проверьте смену видимого состояния вкладки и возврат карточек событий.", "On the homepage, switch All Events → Event Bundles → All Events. Verify the visible tab state changes and the event cards return."],
    ],
    100: [
        ["Каталог на телефоні й комп’ютері", "Каталог на телефоне и компьютере", "Catalog on mobile and desktop"],
        ["Відвідувач має відкрити подію незалежно від ширини екрана.", "Посетитель должен открывать событие независимо от ширины экрана.", "Visitors must be able to open an event at either viewport width."],
        ["На 390 і 1280 px перевірте, що видиму картку можна відкрити й що видимий заголовок відповідає назві картки.", "На 390 и 1280 px проверьте, что видимую карточку можно открыть и что видимый заголовок соответствует названию карточки.", "At 390 and 1280 px, open a visible card and match its name to the visible event heading."],
    ],
}

export const premierExistingGoals: Record<number, Copy> = {
    103: ["Гість має відкрити повний календар із головної та побачити, які періоди доступні.", "Гость должен открыть полный календарь с главной и увидеть доступные периоды.", "A guest must be able to open the full calendar from home and see the available periods."],
    105: ["Перед вибором забігу учасник має знайти публічні рейтинги й повернутися до каталогу.", "Перед выбором забега участник должен найти публичные рейтинги и вернуться в каталог.", "Before choosing a race, participants need access to public ratings and a way back to the catalog."],
    107: ["Каталог має приводити на різні сторінки для різних подій. Перевірка має виявити дубльоване призначення посилань.", "Каталог должен открывать разные страницы для разных событий. Проверка должна выявить ссылки с одинаковым назначением.", "Distinct event cards must open distinct detail pages. The check must catch duplicate link destinations."],
    108: ["Гість має отримати саме той документ, який вибрав у футері, і зберегти можливість повернутися до каталогу.", "Гость должен получить выбранный в подвале документ и сохранить возможность вернуться в каталог.", "Guests must reach the document they selected in the footer and retain access to the catalog."],
    109: ["На телефоні покупець має відкрити подію й дістатися її деталей так само, як на комп’ютері.", "На телефоне покупатель должен открыть событие и добраться до деталей так же, как на компьютере.", "Phone users need the same access to event details as desktop users."],
    110: ["Історія браузера має відновлювати правильні публічні сторінки після порівняння рейтингу й календаря.", "История браузера должна восстанавливать правильные публичные страницы после просмотра рейтинга и календаря.", "Browser history must restore the correct public pages after comparing ratings and the calendar."],
    111: ["Збережене посилання на календар має працювати після перезавантаження й у новому гостьовому сеансі.", "Сохранённая ссылка на календарь должна работать после перезагрузки и в новом гостевом сеансе.", "A bookmarked calendar URL must work after reload and in a fresh guest session."],
    112: ["Команда релізу має швидко побачити, яка публічна сторінка зламалася, у звіті JUnit.", "Команда релиза должна быстро увидеть в отчёте JUnit, какая публичная страница сломалась.", "The release team needs a JUnit report that identifies which public page broke."],
    120: ["Відвідувач, який переглядає рейтинги, має повернутися до календаря та продовжити вибір події.", "Посетитель, просматривающий рейтинги, должен вернуться в календарь и продолжить выбор события.", "Visitors browsing ratings need to return to the calendar and continue choosing an event."],
    122: ["Мобільний і десктопний каталоги мають вести до правильної сторінки вибраної події.", "Мобильный и десктопный каталоги должны вести на страницу выбранного события.", "Mobile and desktop catalogs must open the correct selected event."],
    123: ["Команда релізу має отримати звіт TRX, у якому видно результат кожного публічного маршруту.", "Команда релиза должна получить отчёт TRX с результатом каждого публичного маршрута.", "The release team needs a TRX report showing the outcome of each public journey."],
}
