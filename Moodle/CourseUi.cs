using Q.Sock.Shared.Plugins;
using Q.Sock.Shared.Plugins.UI;

namespace Q.Sock.Server.Modules.Moodle;

internal static class CourseUi
{
    private static UiNode Layout(string content) => new("Column", Children: [
        new("Text", Text: "{data.description}", Visible: "{data.description}", Style: "muted"),
        new(content),
        new("Actions")
    ]);

    public static ModuleScreen Describe(ModuleScreen screen) => screen with
    {
        Ui = screen.Kind switch
        {
            "member-decorations" => new("Decorations"),
            "call-audience" => Layout("Audience"),
            "form" => Layout("Fields"),
            _ => Layout("Items")
        },
        Regions = new()
        {
            ["page.form"] = Layout("Fields"),
            ["page.list"] = Layout("Items")
        }
    };
}
