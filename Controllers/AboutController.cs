using Microsoft.AspNetCore.Mvc;

namespace MaityPoltry.Controllers;

public class AboutController : Controller
{
    [HttpGet("/about-glance")]
    public IActionResult Glance()
    {
        return View();
    }

    [HttpGet("/purpose")]
    public IActionResult Purpose()
    {
        return View();
    }

    [HttpGet("/leadership")]
    public IActionResult Leadership()
    {
        return View();
    }
}
