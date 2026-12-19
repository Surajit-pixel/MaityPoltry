using Microsoft.AspNetCore.Mvc;

namespace MaityPoltry.Controllers;

public class CompanyController : Controller
{
    [HttpGet("/maity-poultries")]
    public IActionResult MaityPoultries()
    {
        return View();
    }

    [HttpGet("/sakrail")]
    public IActionResult Sakrail()
    {
        return View();
    }

    [HttpGet("/maity-feed")]
    public IActionResult MaityFeed()
    {
        return View();
    }
}
