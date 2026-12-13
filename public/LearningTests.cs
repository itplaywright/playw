using System;
using System.Threading.Tasks;
using Microsoft.Playwright;
using Microsoft.Playwright.NUnit;
using NUnit.Framework;

namespace CSharpLearning;

[TestFixture]
public class Foundations
{
    private static int CountFailed(string[] statuses)
    {
        // TODO: Count the statuses that equal "failed", ignoring case.
        throw new NotImplementedException();
    }

    private static bool IsValidQuantity(int quantity)
    {
        // TODO: Return whether quantity is between 1 and 5 inclusive.
        throw new NotImplementedException();
    }

    [Test]
    public void CountsFailedStatuses()
    {
        Assert.Inconclusive("Complete CountFailed and remove this line.");
        Assert.That(CountFailed(new[] { "passed", "FAILED", "skipped", "failed" }), Is.EqualTo(2));
        Assert.That(CountFailed(Array.Empty<string>()), Is.Zero);
    }

    [TestCase(0, false)]
    [TestCase(1, true)]
    [TestCase(5, true)]
    [TestCase(6, false)]
    public void QuantityBoundaries(int quantity, bool valid)
    {
        Assert.Inconclusive("Complete IsValidQuantity and remove this line.");
        Assert.That(IsValidQuantity(quantity), Is.EqualTo(valid));
    }
}

[TestFixture]
public class BrowserPractice : PageTest
{
    [Test]
    public async Task SubmitFeedback()
    {
        await Page.SetContentAsync("""
            <label>Message <input></label>
            <button onclick="document.querySelector('output').textContent='Thank you'">Send</button>
            <output role="status"></output>
            """);

        // TODO: Fill Message with Great event, click Send, then assert the status.
        Assert.Inconclusive("Complete the feedback scenario and remove this line.");
    }

    [TestCase("2", "AED 50.00")]
    [TestCase("3", "AED 75.00")]
    public async Task VerifyCartTotal(string quantity, string expectedTotal)
    {
        await Page.SetContentAsync("""
            <label>Quantity
                <select onchange="document.querySelector('output').textContent='AED '+(25*Number(this.value)).toFixed(2)">
                    <option value="1">1</option><option value="2">2</option><option value="3">3</option>
                </select>
            </label>
            <output role="status">AED 25.00</output>
            """);

        // TODO: Assert the initial total, select quantity, and assert expectedTotal.
        Assert.Inconclusive("Complete the cart scenario and remove this line.");
    }
}
