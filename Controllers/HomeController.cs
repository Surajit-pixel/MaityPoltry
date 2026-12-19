using System.Diagnostics;
using MaityPoltry.Models;
using Microsoft.AspNetCore.Mvc;

namespace MaityPoltry.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;

    public HomeController(ILogger<HomeController> logger)
    {
        _logger = logger;
    }

    [HttpGet("/")]
    [HttpGet("/home")]
    public IActionResult Index()
    {
        return View();
    }

    [HttpGet("/infrastructure")]
    public IActionResult Infrastructure()
    {
        return View();
    }

    [HttpGet("/contact")]
    public IActionResult Contact()
    {
        return View(new ContactFormModel());
    }

    [HttpPost("/contact")]
    [ValidateAntiForgeryToken]
    public IActionResult Contact(ContactFormModel model)
    {
        if (!ModelState.IsValid)
        {
            return View(model);
        }

        _logger.LogInformation("Website enquiry received from {Name} ({Email}).", model.Name, model.Email);
        TempData["EnquirySubmitted"] = $"Thank you, {model.Name}. Your enquiry has been recorded. Connect an email/SMTP service in HomeController to deliver enquiries to your inbox.";
        return RedirectToAction(nameof(Contact));
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
