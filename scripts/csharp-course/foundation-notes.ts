import { localized, type Localized } from "./lesson"

export type TeachingNotes = {
    theory: Localized
    pitfall: Localized
    steps: Localized[]
    example: string
}

const notes = (theory: string, pitfall: string, example: string, ...steps: string[]): TeachingNotes => ({
    theory: localized(theory),
    pitfall: localized(pitfall),
    example,
    steps: steps.map(localized),
})

export const foundationNotes: Record<string, TeachingNotes> = {
    CountFailed: notes(
        "Звіт про прогін будується з масиву рядків. Кожен рядок містить один машинний статус. OrdinalIgnoreCase порівнює такі мітки незалежно від регістру та мови ОС. Лічильник починається з нуля, тому порожній масив обробляється природно.|Отчёт о прогоне строится из массива строк. Каждая строка содержит один машинный статус. OrdinalIgnoreCase сравнивает такие метки без учёта регистра и языка ОС. Счётчик начинается с нуля, поэтому пустой массив обрабатывается естественно.|A run report starts with an array of machine-readable status strings. OrdinalIgnoreCase compares these labels independent of case and operating-system language. A counter starts at zero, so an empty array needs no special branch.",
        "Contains прийме failure або not failed. Порівнюйте весь статус.|Contains может засчитать failure или not failed. Сравнивайте статус целиком.|Contains would match failure or not failed. Compare the whole status.",
        'var labels = new[] { "OPEN", "closed", "Open" };\nint open = labels.Count(label => string.Equals(label, "open", StringComparison.OrdinalIgnoreCase));\nConsole.WriteLine(open); // 2',
        "Переберіть statuses і визначте збіг із failed.|Переберите statuses и определите совпадение с failed.|Visit statuses and identify exact failed labels.",
        "Поверніть кількість збігів, залишивши інші статуси поза підрахунком.|Верните количество совпадений, исключив остальные статусы.|Return the count of matches, excluding other statuses.",
    ),
    IsValidQuantity: notes(
        "Квиткова форма приймає цілу кількість місць. Для включного діапазону мінімум і максимум належать допустимим значенням. QA перевіряє обидві межі та сусідні числа: це допомагає знайти помилки на одиницю. У C# дві умови можна поєднати через && або використати реляційний шаблон із and.|Билетная форма принимает целое число мест. Во включительном диапазоне минимум и максимум входят в допустимые значения. QA проверяет обе границы и ближайшие числа, чтобы заметить ошибку на единицу. В C# две проверки можно объединить через && либо записать как реляционный шаблон с and.|A ticket form accepts a whole number of seats. An inclusive range accepts its minimum and maximum. Boundary testing checks both edges and their nearest neighbors to catch off-by-one mistakes. C# can combine comparisons with && or use an and relational pattern.",
        "З оператором > замість >= значення 1 стане недопустимим. З || замість && пройдуть навіть значення поза діапазоном.|Оператор > вместо >= отклонит 1. Оператор || вместо && пропустит даже значения вне диапазона.|Using > instead of >= rejects 1. Using || instead of && accepts values outside the range.",
        'int age = 18;\nbool canRegister = age is >= 18 and <= 70;\nConsole.WriteLine(canRegister); // True\nConsole.WriteLine(17 is >= 18 and <= 70); // False',
        "У методі IsValidQuantity перевірте, чи quantity досягає мінімуму 1.|В IsValidQuantity проверьте, что quantity достигает минимума 1.|In IsValidQuantity, check that quantity reaches the minimum of 1.",
        "Перевірте верхню межу 5 і поверніть true, лише якщо обидві перевірки пройдено.|Проверьте верхнюю границу 5 и верните true, только когда обе проверки прошли.|Check the upper bound of 5 and return true only when both conditions hold.",
        "Звірте поведінку для 0, 1, 5 і 6 перед запуском.|Сверьте поведение для 0, 1, 5 и 6 перед запуском.|Walk through 0, 1, 5, and 6 before running the checks.",
    ),
    NormalizeUrl: notes(
        "Базовий URL складають зі шляхом, тому пробіли й зайві кінцеві риски створюють нестабільні адреси. Trim прибирає пробіли на краях; TrimEnd із символом видаляє повтор цього символу в кінці.|Базовый URL соединяют с путём. Пробелы и лишние слеши на конце дают неожиданные адреса. Trim убирает внешние пробелы, а TrimEnd с символом удаляет его повторения в конце.|A base URL is joined with a route. Whitespace and repeated trailing slashes can break that join. Trim removes outer whitespace and TrimEnd with a character removes repeated copies from the end.",
        "Replace по всьому рядку може пошкодити https:// або внутрішній шлях.|Replace по всей строке может испортить https:// или внутренний путь.|A global Replace can damage https:// or delimiters inside the path.",
        'string folder = "  reports/latest///  ";\nstring clean = folder.Trim().TrimEnd(\'/\');\nConsole.WriteLine(clean); // reports/latest',
        "Спочатку очистіть краї рядка від пробілів.|Сначала уберите пробелы по краям строки.|Trim whitespace from the edges first.",
        "Видаліть кінцеві риски та поверніть очищений рядок.|Удалите конечные слеши и верните очищенную строку.|Remove trailing slashes and return the normalized string.",
    ),
    VersionLabel: notes(
        "Мітка версії допомагає зіставити звіт із білдом. Інтерполяція підставляє значення виразу у фігурні дужки. major і minor — окремі компоненти версії, а крапка є частиною формату.|Метка версии связывает отчёт со сборкой. Интерполяция подставляет выражения в фигурные скобки. major и minor — отдельные компоненты версии, точка — часть формата.|A version label ties a report to its build. String interpolation inserts expressions in braces. major and minor are separate components and the dot is literal formatting.",
        "Запис версії як decimal губить різницю між 1.1 і 1.10.|Запись версии как decimal теряет разницу между 1.1 и 1.10.|Treating a version as a decimal loses the distinction between 1.1 and 1.10.",
        'int shard = 3;\nstring label = $"run-shard-{shard}";\nConsole.WriteLine(label); // run-shard-3',
        "Створіть рядок із префіксом v і двома компонентами через крапку.|Соберите строку с префиксом v и двумя компонентами через точку.|Build a string with a v prefix and two dot-separated components.",
        "Поверніть рядок, зберігши minor як ціле значення.|Верните строку, сохранив minor отдельным целым значением.|Return the string while keeping minor as a separate integer.",
    ),
    ReadBrowser: notes(
        "Словник конфігурації може бути неповним. TryGetValue повертає ознаку наявності ключа та саме значення через out. Так відсутній ключ та наявний ключ можна обробити окремо.|В словаре конфигурации могут отсутствовать ключи. TryGetValue возвращает признак наличия и значение через out. Это позволяет отдельно обработать отсутствие ключа и найденное значение.|A configuration dictionary can omit keys. TryGetValue returns a presence flag and exposes the value through out, so the two cases stay explicit.",
        "Індексатор settings[\"browser\"] кидає виняток для відсутнього ключа.|Индексатор settings[\"browser\"] выбрасывает исключение при отсутствии ключа.|The settings[\"browser\"] indexer throws when the key is absent.",
        'var config = new Dictionary<string, string> { ["region"] = "EU" };\nstring region = config.TryGetValue("region", out var value) ? value : "global";\nConsole.WriteLine(region); // EU',
        "Перевірте наявність browser без індексатора.|Проверьте наличие browser без индексатора.|Check whether browser is present without an indexer lookup.",
        "Якщо ключ знайдено, поверніть його значення; інакше chromium.|Если ключ найден, верните его значение, иначе chromium.|Return the configured value when found and chromium otherwise.",
    ),
    DisplayName: notes(
        "Ім’я може бути null, порожнім або складатися з пробілів. Це три форми відсутнього вводу. IsNullOrWhiteSpace перевіряє їх одним викликом, а Trim нормалізує лише непорожнє ім’я.|Имя может быть null, пустым или состоять из пробелов. Это три формы отсутствующего ввода. IsNullOrWhiteSpace проверяет их одним вызовом, а Trim очищает непустое имя.|A name may be null, empty, or whitespace-only. IsNullOrWhiteSpace covers all three forms of missing input, and Trim normalizes the nonempty case.",
        "Виклик Trim до перевірки null призводить до винятку.|Вызов Trim до проверки null приводит к исключению.|Trimming before checking null can throw.",
        'string? region = "  ";\nstring display = string.IsNullOrWhiteSpace(region) ? "Global" : region.Trim();\nConsole.WriteLine(display); // Global',
        "Визначте, чи ім’я відсутнє.|Определите, отсутствует ли имя.|Determine whether the input is missing.",
        "Поверніть Guest або очищене введене ім’я.|Верните Guest или очищенное введённое имя.|Return Guest or the trimmed supplied name.",
    ),
    ReadMessage: notes(
        "Запис журналу містить службовий рівень до першого роздільника. У самому повідомленні роздільник може зустрічатись знову. IndexOf повертає перший індекс, а діапазон [index..] бере залишок рядка.|Запись журнала содержит служебный уровень до первого разделителя. В самом сообщении разделитель может встречаться снова. IndexOf возвращает первый индекс, диапазон [index..] берёт остаток.|A log line carries its level before the first separator. The message may contain more separators. IndexOf returns the first position and a range slice keeps the remaining text.",
        "Split по всіх роздільниках і вибір другого елемента відкидає частину повідомлення.|Split по всем разделителям с выбором второго элемента теряет продолжение сообщения.|Splitting on every separator and taking the second field drops part of the message.",
        'string row = "status:cart:timeout";\nint separator = row.IndexOf(\':\');\nConsole.WriteLine(row[(separator + 1)..]); // cart:timeout',
        "Знайдіть першу вертикальну риску та обробіть випадок, коли її немає.|Найдите первую вертикальную черту и обработайте её отсутствие.|Find the first pipe and handle a missing separator.",
        "Візьміть текст після неї, очистіть краї й поверніть його.|Возьмите текст после неё, очистите края и верните его.|Take the text after it, trim the edges, and return it.",
    ),
    PassedNames: notes(
        "У LINQ Where залишає записи, що проходять умову, а Select перетворює кожен із них. Після цього string.Join формує коротку строку звіту із заданим роздільником.|В LINQ Where оставляет записи по условию, а Select преобразует каждую из них. Затем string.Join собирает строку отчёта с заданным разделителем.|LINQ Where keeps records that meet a predicate and Select projects each record. Then string.Join combines the projected values for display.",
        "Відбір за частиною статусу може включити непередбачену мітку. Зберігайте порядок вхідних записів.|Поиск по части статуса может включить лишнюю метку. Сохраняйте порядок входных записей.|Substring matching can include unintended labels. Preserve input order.",
        'var records = new[] { (Id: "A", Active: true), (Id: "B", Active: false) };\nConsole.WriteLine(string.Join(",", records.Where(row => row.Active).Select(row => row.Id))); // A',
        "Відберіть лише записи з точним статусом passed.|Отберите только записи с точным статусом passed.|Keep only records with an exact passed status.",
        "Зберіть їхні імена через кому в початковому порядку.|Соберите их имена через запятую в исходном порядке.|Join their names in the original order.",
    ),
    UniqueIds: notes(
        "HashSet зберігає вже побачені значення. Add повертає true тільки для нового елемента, тому можна додавати записи до результату в тому самому порядку, в якому вони прийшли.|HashSet хранит увиденные значения. Add возвращает true только для нового элемента, поэтому результат можно собирать в порядке входных записей.|A HashSet tracks values already seen. Add returns true for a new value, allowing you to preserve first occurrence order.",
        "Сортування результату міняє порядок, а ігнорування регістру зіллє різні ID.|Сортировка меняет порядок, а игнорирование регистра объединяет разные ID.|Sorting changes the ordering, and case-insensitive matching merges distinct IDs.",
        'var known = new HashSet<string>(StringComparer.Ordinal);\nConsole.WriteLine(known.Add("A")); // True\nConsole.WriteLine(known.Add("A")); // False',
        "Підготуйте множину для вже побачених ID.|Подготовьте множество для увиденных ID.|Track previously seen IDs in a set.",
        "Залишайте тільки перші появи й об’єднайте їх через кому.|Оставьте только первые появления и объедините их через запятую.|Keep only first appearances and join them with commas.",
    ),
    SortDurations: notes(
        "Щоб почати аналіз із найповільнішого тесту, відсортуйте числові значення за спаданням. OrderByDescending створює впорядковану послідовність, не змінюючи масив.|Чтобы начать анализ с самого медленного теста, отсортируйте числовые значения по убыванию. OrderByDescending создаёт упорядоченную последовательность и сохраняет исходный массив.|Descending numeric order puts the slowest test first. OrderByDescending creates an ordered sequence without mutating the input array.",
        "Сортування рядкових представлень поставить 9 перед 100. Сортуйте числа до Join.|Сортировка строковых представлений поставит 9 перед 100. Сортируйте числа до Join.|Sorting string representations can order 9 before 100. Sort the numbers before joining.",
        'int[] scores = [2, 30, 10];\nConsole.WriteLine(string.Join(",", scores.OrderByDescending(score => score))); // 30,10,2',
        "Відсортуйте тривалості від найбільшої до найменшої.|Отсортируйте длительности от большей к меньшей.|Order durations from largest to smallest.",
        "Перетворіть послідовність на рядок із комами й збережіть повтори.|Преобразуйте последовательность в строку с запятыми и сохраните повторы.|Join with commas and preserve duplicates.",
    ),
    ReadTimeout: notes(
        "У змінних середовища навіть числа приходять як текст. TryParse перевіряє формат без винятку. Після успішного розбору потрібна окрема перевірка діапазону, оскільки формат 0 також валідний.|В переменных окружения числа приходят текстом. TryParse проверяет формат без исключения. После разбора нужна проверка диапазона, поскольку 0 тоже корректное целое.|Environment variables arrive as text. TryParse checks format without exceptions. A separate range check is needed because 0 parses correctly.",
        "Перевірка лише TryParse пропускає нуль і від’ємні тайм-аути.|Проверка только TryParse пропускает нулевые и отрицательные тайм-ауты.|A format-only check accepts zero and negative timeouts.",
        'bool read = int.TryParse("12", out int quantity);\nConsole.WriteLine(read && quantity > 0); // True',
        "Спробуйте прочитати ціле число.|Попробуйте прочитать целое число.|Attempt to parse an integer.",
        "Поверніть його лише якщо воно додатне; інакше поверніть стандартний тайм-аут.|Верните его только если оно положительное, иначе верните тайм-аут по умолчанию.|Use the parsed value only when positive, otherwise return the default.",
    ),
    Priority: notes(
        "Правила пріоритету застосовуються в визначеному порядку. Спочатку перевіряється блокуюча умова, після неї — поріг інших помилок. Це називають раннім виходом, якщо метод одразу повертає результат.|Правила приоритета применяются в заданном порядке. Сначала проверяется блокирующее условие, затем порог остальных ошибок. Если метод сразу возвращает результат, это ранний выход.|Priority rules are evaluated in order. Check a release blocker first, then the remaining failure count. Returning immediately is an early exit.",
        "Якщо перевірити лічильник першим, помилка оплати може отримати нижчий пріоритет.|Если сначала проверить счётчик, сбой оплаты может получить меньший приоритет.|A count-first branch can give payment failure the wrong priority.",
        'static string Report(bool blocked, int pending)\n{\n    if (blocked) return "blocked";\n    return pending > 0 ? "pending" : "ready";\n}',
        "Застосуйте правило блокування платежу першим.|Примените правило блокировки оплаты первым.|Apply the payment-blocking rule first.",
        "Виберіть між high і normal за кількістю помилок.|Выберите high или normal по количеству ошибок.|Choose high or normal from the remaining failure count.",
    ),
    ToAmount: notes(
        "Системи платежів часто передають суму в мінімальних одиницях, щоб уникати помилок двійкової арифметики. У C# decimal зручний для грошей, а суфікс m задає тип літерала.|Платёжные системы часто передают суммы в минимальных единицах. В C# decimal подходит для денег, а суффикс m определяет тип литерала.|Payment systems often transmit minor units as integers. In C#, decimal is appropriate for money and the m suffix makes a literal decimal.",
        "Якщо спочатку поділити int на int, дробова частина втратиться до приведення типу.|Если сначала делить int на int, дробная часть теряется до преобразования типа.|Dividing int by int discards the fraction before any conversion.",
        'decimal half = 5 / 2m;\nConsole.WriteLine(half); // 2.5 (culture-dependent separator)',
        "Виконайте ділення в decimal, використовуючи 100m.|Выполните деление в decimal, используя 100m.|Perform decimal division using 100m.",
        "Поверніть число та збережіть знак від’ємного значення.|Верните число с сохранением знака отрицательного значения.|Return the numeric amount and preserve the sign.",
    ),
    ReadLabel: notes(
        "Func<Task<string>> — це функція, яка повертає майбутній результат. await призупиняє метод до завершення Task. Після цього отримане значення можна обробити як звичайний рядок.|Func<Task<string>> — функция, которая возвращает будущий результат. await приостанавливает метод до завершения Task. Затем значение можно обработать как строку.|Func<Task<string>> is a function that returns a future value. await suspends the method until the task completes. The result is then available as a string.",
        "Result блокує потік. Повторний виклик load може запустити роботу двічі.|Result блокирует поток. Повторный вызов load может запустить операцию дважды.|Result blocks the thread. Calling load twice can repeat the operation.",
        'static async Task<int> LengthAsync(Func<Task<string>> read)\n{\n    string text = await read();\n    return text.Length;\n}',
        "Викличте load один раз і дочекайтеся його результату.|Вызовите load один раз и дождитесь результата.|Call load once and await the result.",
        "Очистіть краї отриманого рядка й поверніть значення.|Очистите края полученной строки и верните её.|Trim the returned text and return it.",
    ),
    PassPercent: notes(
        "Відсоток — частка, помножена на 100. Для точного округлення спочатку обчисліть decimal, потім застосуйте Math.Round. AwayFromZero гарантує, що 12.5 стане 13.|Процент — доля, умноженная на 100. Для точного округления сначала вычислите decimal, затем примените Math.Round. AwayFromZero округлит 12.5 до 13.|Percentage is a fraction multiplied by 100. Compute it in decimal and then call Math.Round. With AwayFromZero, 12.5 rounds to 13.",
        "Першим обробіть total=0. Якщо ділити int на int, навіть валідний відсоток буде спотворено.|Сначала обработайте total=0. Целочисленное деление исказит даже допустимый процент.|Handle total=0 before division. Integer division distorts valid percentages too.",
        'decimal share = 1 * 100m / 8;\nint rounded = (int)Math.Round(share, MidpointRounding.AwayFromZero);\nConsole.WriteLine(rounded); // 13',
        "Обробіть порожній прогін і поверніть 0.|Обработайте пустой прогон и верните 0.|Return 0 for an empty run.",
        "Обчисліть частку в decimal і застосуйте заданий спосіб округлення.|Вычислите долю в decimal и примените заданный способ округления.|Compute the percentage in decimal and apply the requested rounding mode.",
    ),
}
