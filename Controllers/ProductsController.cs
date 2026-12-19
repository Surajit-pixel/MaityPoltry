using Microsoft.AspNetCore.Mvc;

namespace MaityPoltry.Controllers;

public class ProductsController : Controller
{
    [HttpGet("/egg")]
    public IActionResult Egg()
    {
        return View();
    }

    [HttpGet("/biofertilizer")]
    public IActionResult BioFertilizer()
    {
        return View();
    }

    [HttpGet("/packaging")]
    public IActionResult Packaging()
    {
        return View();
    }

    [HttpGet("/animal-feed")]
    public IActionResult AnimalFeed()
    {
        return View();
    }

    [HttpGet("/gotary")]
    public IActionResult Goatery()
    {
        return View();
    }
}
