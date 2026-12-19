using Microsoft.AspNetCore.Mvc;

namespace MaityPoltry.Controllers;

public class BrandsController : Controller
{
    [HttpGet("/maity-egg-brand")]
    public IActionResult MaityEgg()
    {
        return View();
    }

    [HttpGet("/subriddhi")]
    public IActionResult Subriddhi()
    {
        return View();
    }
}
